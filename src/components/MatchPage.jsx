import { useMemo, useState } from 'react'
import { getMatch } from '../api/cricbuzz'
import { useEndpoint } from '../hooks/useEndpoint'
import { formatInnings, formatStart } from '../utils'
import { CommentaryTab, HighlightsTab, InfoTab, OversTab, ScorecardTab, SquadsTab } from './MatchTabs'
import { ErrorState, Spinner } from './States'

const TABS = [
  { id: 'info', label: 'Info' },
  { id: 'live', label: 'Live' },
  { id: 'scorecard', label: 'Scorecard' },
  { id: 'squads', label: 'Squads' },
  { id: 'overs', label: 'Overs' },
  { id: 'highlights', label: 'Highlights' },
]

/** Opens on the tab that suits the match state, so nobody lands on an empty panel. */
function defaultTab(info) {
  if (!info) return 'info'
  if (info.complete) return 'scorecard'
  if (info.state === 'Preview' || !info.mini_score) return 'info'
  return 'live'
}

function MiniScore({ mini }) {
  if (!mini) return null
  const { striker, non_striker: ns, bowler } = mini
  return (
    <div className="mini">
      {striker?.name && (
        <div className="mini__row">
          <span className="mini__label">Batting</span>
          <span>
            {striker.name} {striker.runs}({striker.balls})<span className="mini__star">*</span>
            {ns?.name ? ` · ${ns.name} ${ns.runs}(${ns.balls})` : ''}
          </span>
        </div>
      )}
      {bowler?.name && (
        <div className="mini__row">
          <span className="mini__label">Bowling</span>
          <span>
            {bowler.name} {bowler.wickets}/{bowler.runs} ({bowler.overs})
          </span>
        </div>
      )}
      {mini.current_run_rate != null && (
        <div className="mini__row">
          <span className="mini__label">Run rate</span>
          <span>
            CRR {mini.current_run_rate}
            {mini.required_run_rate ? ` · RRR ${mini.required_run_rate}` : ''}
          </span>
        </div>
      )}
      {mini.recent_overs && (
        <div className="mini__row">
          <span className="mini__label">Recent</span>
          <span className="mini__recent">{mini.recent_overs}</span>
        </div>
      )}
      {mini.last_wicket && (
        <div className="mini__row">
          <span className="mini__label">Last wkt</span>
          <span>{mini.last_wicket}</span>
        </div>
      )}
    </div>
  )
}

function TeamLine({ team, innings }) {
  // The scoreline comes from whichever innings this team batted
  const mine = (innings || []).filter((i) => i.batting_team_id === team?.id)
  if (!team) return null
  return (
    <div className="scoreline">
      <span className="scoreline__team">{team.short_name}</span>
      <span className="scoreline__runs">{mine.length ? mine.map(formatInnings).join(' & ') : '—'}</span>
    </div>
  )
}

export function MatchPage({ matchId, fallback, onBack }) {
  const { data: info, error, loading } = useEndpoint(() => getMatch(matchId), `mi-${matchId}`)
  const [tab, setTab] = useState(null)
  const active = tab ?? defaultTab(info)

  const head = info || fallback || {}
  const title = `${head.team1?.name || head.team1?.short_name} vs ${head.team2?.name || head.team2?.short_name}, ${head.description || ''}, ${head.series_name || ''}`

  // /match reports each innings only inside mini_score, so fall back to the list payload
  const innings = useMemo(() => {
    const fromList = []
    for (const t of [fallback?.team1, fallback?.team2]) {
      for (const i of t?.innings || []) fromList.push({ ...i, batting_team_id: t.id })
    }
    return fromList
  }, [fallback])

  if (loading && !info) return <Spinner label="Loading match…" />

  return (
    <div className="page">
      <button className="back" onClick={onBack}>
        ‹ All matches
      </button>

      <h2 className="page__title">{title}</h2>
      <p className="page__meta">
        {head.series_name && <span>Series: {head.series_name}</span>}
        {head.venue?.ground && (
          <span>
            Venue: {head.venue.ground}
            {head.venue.city ? `, ${head.venue.city}` : ''}
          </span>
        )}
        {head.start_time && <span>Date &amp; Time: {formatStart(head.start_time)}</span>}
      </p>

      {error && <ErrorState error={error} />}

      <div className="summary">
        <p className="summary__status">{info?.status || fallback?.status}</p>
        <TeamLine team={head.team1} innings={innings} />
        <TeamLine team={head.team2} innings={innings} />
        {info?.players_of_the_match?.length > 0 && (
          <div className="potm">
            <span className="potm__label">Player of the match</span>
            {info.players_of_the_match.map((p) => (
              <span className="potm__who" key={p.id}>
                {p.image && <img className="potm__face" src={p.image} alt="" />}
                {p.name}
                {p.batting_summary ? ` · ${p.batting_summary}` : ''}
                {p.bowling_summary ? ` · ${p.bowling_summary}` : ''}
              </span>
            ))}
          </div>
        )}
        <MiniScore mini={info?.mini_score} />
      </div>

      <nav className="mtabs">
        {TABS.map((t) => (
          <button key={t.id} className={`mtab ${active === t.id ? 'mtab--on' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </nav>

      <div className="mpanel">
        {active === 'info' && <InfoTab info={info} />}
        {active === 'live' && <CommentaryTab matchId={matchId} />}
        {active === 'scorecard' && <ScorecardTab matchId={matchId} />}
        {active === 'squads' && <SquadsTab matchId={matchId} />}
        {active === 'overs' && <OversTab matchId={matchId} />}
        {active === 'highlights' && <HighlightsTab matchId={matchId} />}
      </div>

      {(info?.url || fallback?.url) && (
        <a className="detail__link" href={info?.url || fallback?.url} target="_blank" rel="noreferrer">
          Open on Cricbuzz ↗
        </a>
      )}
    </div>
  )
}
