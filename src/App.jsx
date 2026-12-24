import { useMemo, useState } from 'react'
import { Carousel } from './components/Carousel'
import { MatchCard } from './components/MatchCard'
import { MatchPage } from './components/MatchPage'
import { MatchStrip } from './components/MatchStrip'
import { Empty, ErrorState, Spinner } from './components/States'
import { StatusTabs, TopNav } from './components/TopNav'
import { useCredits } from './hooks/useCredits'
import { useMatches } from './hooks/useMatches'
import { TYPES, groupBySeries } from './utils'

const REFRESH_OPTIONS = [
  { ms: 0, label: 'Off' },
  { ms: 60_000, label: '1m' },
  { ms: 5 * 60_000, label: '5m' },
  { ms: 15 * 60_000, label: '15m' },
]

export default function App() {
  const [status, setStatus] = useState('live')
  const [type, setType] = useState('all')
  const [refreshMs, setRefreshMs] = useState(0)
  const [openId, setOpenId] = useState(null)
  const [query, setQuery] = useState('')

  // Auto-refresh only makes sense for matches in progress
  const effectiveRefresh = status === 'live' ? refreshMs : 0
  const { data, error, loading, updatedAt, reload } = useMatches(status, effectiveRefresh)
  const { remaining, usedThisSession } = useCredits()

  const matches = data?.matches || []

  const counts = useMemo(() => {
    const c = { all: matches.length }
    for (const m of matches) {
      const k = (m.match_type || '').toLowerCase()
      c[k] = (c[k] || 0) + 1
    }
    return c
  }, [matches])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return matches.filter((m) => {
      if (type !== 'all' && (m.match_type || '').toLowerCase() !== type) return false
      if (!q) return true
      return [m.team1?.name, m.team2?.name, m.series_name, m.description, m.venue?.ground]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q))
    })
  }, [matches, type, query])

  const groups = useMemo(() => groupBySeries(filtered), [filtered])
  const openMatch = useMemo(() => matches.find((m) => m.match_id === openId), [matches, openId])

  function pickStatus(next) {
    setStatus(next)
    setOpenId(null)
  }

  return (
    <div className="app">
      <TopNav status={status} onStatus={pickStatus} query={query} onQuery={setQuery} onHome={() => setOpenId(null)} />

      <MatchStrip matches={matches} selectedId={openId} onOpen={setOpenId} />

      <div className="bar">
        <StatusTabs status={status} onStatus={pickStatus} />

        <div className="chips">
          {TYPES.map((t) => {
            const n = counts[t.id] || 0
            return (
              <button
                key={t.id}
                className={`chip ${type === t.id ? 'chip--on' : ''}`}
                onClick={() => setType(t.id)}
                disabled={n === 0 && t.id !== 'all'}
              >
                {t.label} <span className="chip__n">{n}</span>
              </button>
            )
          })}
        </div>

        <div className="bar__right">
          {status === 'live' && (
            <label className="auto">
              Auto-refresh
              <select value={refreshMs} onChange={(e) => setRefreshMs(Number(e.target.value))}>
                {REFRESH_OPTIONS.map((o) => (
                  <option key={o.ms} value={o.ms}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button className="btn" onClick={reload} disabled={loading}>
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
          <span className="credits" title="api.sh free tier: 1,000 credits per month">
            {remaining != null ? `${remaining} credits left` : `${usedThisSession} used`}
          </span>
          {updatedAt && <span className="stamp">{new Date(updatedAt).toLocaleTimeString()}</span>}
        </div>
      </div>

      <main className="main">
        {loading && !data && <Spinner />}
        {error && <ErrorState error={error} onRetry={reload} />}

        {openId ? (
          <MatchPage matchId={openId} fallback={openMatch} onBack={() => setOpenId(null)} />
        ) : (
          !loading &&
          !error && (
            <>
              {filtered.length > 0 && (
                <Carousel>
                  {filtered.map((m) => (
                    <MatchCard key={m.match_id} match={m} compact onOpen={setOpenId} />
                  ))}
                </Carousel>
              )}

              {filtered.length === 0 && (
                <Empty label={query ? `No matches for “${query}”.` : `No ${status} matches here.`} />
              )}

              {groups.map((g) => (
                <section key={g.id} className="series">
                  <h3 className="series__name">{g.name}</h3>
                  <div className="grid">
                    {g.matches.map((m) => (
                      <MatchCard key={m.match_id} match={m} onOpen={setOpenId} />
                    ))}
                  </div>
                </section>
              ))}
            </>
          )
        )}
      </main>
    </div>
  )
}
