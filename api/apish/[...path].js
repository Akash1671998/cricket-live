// Server-side proxy for api.api.sh.
//
// Two reasons this has to exist:
//   1. The upstream sends no CORS headers, so a browser can never call it directly.
//   2. The API key must stay off the client. It lives here, in APISH_KEY, and is
//      only ever attached on this side of the wire.
//
// Mirrors the dev proxy in vite.config.js, so dev and production behave the same.

const UPSTREAM = 'https://api.api.sh'

// Only proxy what the app actually uses, so this can't be used as an open relay
// against the rest of the upstream API on your credits.
const ALLOWED_PATH = /^\/cricbuzz\/v1\/[A-Za-z0-9/_-]*$/

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }

  const key = process.env.APISH_KEY
  if (!key) {
    return res.status(500).json({
      success: false,
      error: 'Proxy is missing APISH_KEY. Set it in the Vercel project settings.',
    })
  }

  const { path, ...rest } = req.query
  const segments = Array.isArray(path) ? path : [path].filter(Boolean)
  const upstreamPath = '/' + segments.join('/')

  if (!ALLOWED_PATH.test(upstreamPath)) {
    return res.status(404).json({ success: false, error: 'Unknown endpoint' })
  }

  const qs = new URLSearchParams()
  for (const [k, v] of Object.entries(rest)) {
    if (v === undefined || v === null || v === '') continue
    qs.append(k, Array.isArray(v) ? v[0] : v)
  }

  let upstream
  try {
    upstream = await fetch(`${UPSTREAM}${upstreamPath}?${qs}`, {
      headers: { 'x-api-key': key },
    })
  } catch {
    return res.status(502).json({ success: false, error: 'Could not reach the upstream API.' })
  }

  // The client reads these to show the remaining credit balance.
  for (const h of ['x-credits-remaining', 'x-credits-used', 'x-request-id']) {
    const value = upstream.headers.get(h)
    if (value !== null) res.setHeader(h, value)
  }

  const body = await upstream.text()
  res.status(upstream.status)
  res.setHeader('content-type', upstream.headers.get('content-type') || 'application/json')
  // Short shared cache: repeat viewers don't each cost a credit.
  res.setHeader('cache-control', upstream.ok ? 'public, max-age=0, s-maxage=20' : 'no-store')
  return res.send(body)
}
