export const STATUSES = [
  { id: 'live', label: 'Live' },
  { id: 'recent', label: 'Recent' },
  { id: 'upcoming', label: 'Upcoming' },
]

export const TYPES = [
  { id: 'all', label: 'All' },
  { id: 'international', label: 'International' },
  { id: 'league', label: 'League' },
  { id: 'domestic', label: 'Domestic' },
  { id: 'women', label: 'Women' },
]

/** Cricbuzz counts balls as 0.1-0.6, so a trailing .6 means the over is complete. */
function normalizeOvers(overs) {
  if (overs == null) return null
  const whole = Math.floor(overs)
  const balls = Math.round((overs - whole) * 10)
  return balls >= 6 ? whole + 1 : overs
}

/** Formats one innings as "248/6 (43.2)", collapsing a 10-wicket innings to "248". */
export function formatInnings(inn) {
  if (!inn) return ''
  // /matches names the total `runs`, /scorecard names it `score`
  const runs = inn.runs ?? inn.score
  if (runs == null) return ''
  const wkts = inn.wickets ?? 0
  const score = wkts >= 10 ? `${runs}` : `${runs}/${wkts}`
  const ov = normalizeOvers(inn.overs)
  const overs = ov != null ? ` (${ov})` : ''
  const dec = inn.declared ? 'd' : ''
  return `${score}${dec}${overs}`
}

export function teamScore(team) {
  if (!team?.innings?.length) return null
  return team.innings.map(formatInnings).join(' & ')
}

export function formatStart(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function countdown(iso) {
  if (!iso) return ''
  const ms = new Date(iso).getTime() - Date.now()
  if (Number.isNaN(ms) || ms <= 0) return ''
  const mins = Math.round(ms / 60000)
  if (mins < 60) return `in ${mins}m`
  const hrs = Math.round(mins / 60)
  if (hrs < 48) return `in ${hrs}h`
  return `in ${Math.round(hrs / 24)}d`
}

/** True while the match is actually being played, not just listed under "live". */
export function isInPlay(match) {
  const s = (match.state || '').toLowerCase()
  return s.includes('progress') || s.includes('innings break') || s.includes('rain') || s.includes('stump')
}

/** Compresses a long status into something that fits a strip pill. */
export function shortStatus(match) {
  const s = match.status || match.state_title || ''
  if (match.state === 'Preview') return countdown(match.start_time) || 'Preview'
  // "India won by 5 wkts" reads as "IND won" once the team is known
  for (const t of [match.team1, match.team2]) {
    if (t?.name && t?.short_name && s.startsWith(`${t.name} won`)) return `${t.short_name} won`
  }
  return s
}

export function groupBySeries(matches = []) {
  const map = new Map()
  for (const m of matches) {
    const key = m.series_id ?? m.series_name ?? 'other'
    if (!map.has(key)) map.set(key, { id: key, name: m.series_name || 'Other matches', matches: [] })
    map.get(key).matches.push(m)
  }
  return [...map.values()]
}
