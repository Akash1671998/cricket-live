const PROXY_BASE = '/api/apish'

// The API sends no CORS headers and requires a key, so the browser never calls it
// directly. Every environment goes through a proxy that holds the key server-side:
// dev uses the Vite proxy (vite.config.js); production uses VITE_PROXY_BASE, or a
// same-origin /apish route when the proxy is deployed alongside the app.
const BASE = import.meta.env.DEV ? PROXY_BASE : (import.meta.env.VITE_PROXY_BASE || PROXY_BASE)

const CACHE_PREFIX = 'apish:'
const listeners = new Set()

export const credits = { remaining: null, usedThisSession: 0 }

export function onCreditsChange(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function emit() {
  listeners.forEach((fn) => fn({ ...credits }))
}

function cacheGet(key, ttlMs) {
  try {
    const hit = sessionStorage.getItem(CACHE_PREFIX + key)
    if (!hit) return null
    const { at, data } = JSON.parse(hit)
    // Stale entries are dropped so a refresh actually costs a credit
    if (Date.now() - at > ttlMs) return null
    return data
  } catch {
    return null
  }
}

function cacheSet(key, data) {
  try {
    sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ at: Date.now(), data }))
  } catch {
    /* quota full — caching is best effort */
  }
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

const MESSAGES = {
  401: "API key missing or invalid. In dev, put your key in .env as VITE_APISH_KEY and restart the dev server; in production, check the key on your proxy.",
  402: 'Out of credits. The free tier gives 1,000 credits per month.',
  403: 'This key is not allowed to call the Cricbuzz endpoints.',
  404: 'Not found — that match or series id does not exist.',
  429: 'Rate limited. Wait a moment and try again.',
  502: 'Cricbuzz did not respond. Try again shortly.',
  503: 'This endpoint is paused upstream. Try again later.',
}

/** Single entry point for every Cricbuzz call: caches, tracks credits, normalises errors. */
export async function apish(path, params = {}, { ttl = 30_000, force = false } = {}) {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  )
  const key = `${path}?${qs}`

  if (!force) {
    const cached = cacheGet(key, ttl)
    if (cached) return { data: cached, cached: true }
  }

  let res
  try {
    res = await fetch(`${BASE}${path}?${qs}`)
  } catch {
    throw new ApiError('Network error — check your connection.', 0)
  }

  const remaining = res.headers.get('x-credits-remaining')
  if (remaining !== null) {
    credits.remaining = Number(remaining)
    emit()
  }

  if (!res.ok) {
    let detail = ''
    try {
      detail = (await res.json())?.error || ''
    } catch {
      /* body was not JSON */
    }
    throw new ApiError(MESSAGES[res.status] || detail || `Request failed (${res.status})`, res.status)
  }

  const data = await res.json()
  if (!data.cached) {
    credits.usedThisSession += data.credits_used ?? 1
    emit()
  }
  cacheSet(key, data)
  return { data, cached: false }
}
