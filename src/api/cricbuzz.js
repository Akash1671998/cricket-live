import { apish } from './client'

const LIVE_TTL = 30_000
const STATIC_TTL = 10 * 60_000

/** Always fetched unfiltered; match_type is filtered in the UI so changing it costs no credits. */
export function getMatches({ status = 'live', force = false } = {}) {
  // Live data goes stale fast; finished and scheduled matches do not
  const ttl = status === 'live' ? LIVE_TTL : STATIC_TTL
  return apish('/cricbuzz/v1/matches', { status, type: 'all', raw: 0 }, { ttl, force })
}

export function getMatch(matchId, { force = false } = {}) {
  return apish('/cricbuzz/v1/match', { match_id: matchId, raw: 0 }, { ttl: LIVE_TTL, force })
}

export function getScorecard(matchId, { force = false } = {}) {
  return apish('/cricbuzz/v1/scorecard', { match_id: matchId, raw: 0 }, { ttl: LIVE_TTL, force })
}

export function getCommentary(matchId, { force = false } = {}) {
  return apish('/cricbuzz/v1/commentary', { match_id: matchId, raw: 0 }, { ttl: LIVE_TTL, force })
}

export function getOvers(matchId, { force = false } = {}) {
  return apish('/cricbuzz/v1/overs', { match_id: matchId, raw: 0 }, { ttl: LIVE_TTL, force })
}

export function getSquads(matchId, { force = false } = {}) {
  return apish('/cricbuzz/v1/squads', { match_id: matchId, raw: 0 }, { ttl: STATIC_TTL, force })
}

export function getHighlights(matchId, { force = false } = {}) {
  return apish('/cricbuzz/v1/highlights', { match_id: matchId, type: 'all', raw: 0 }, { ttl: LIVE_TTL, force })
}

export function getPointsTable(seriesId, { force = false } = {}) {
  return apish('/cricbuzz/v1/points-table', { series_id: seriesId, raw: 0 }, { ttl: STATIC_TTL, force })
}
