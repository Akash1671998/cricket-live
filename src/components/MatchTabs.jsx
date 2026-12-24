import { getCommentary, getHighlights, getOvers, getScorecard, getSquads } from '../api/cricbuzz'
import { useEndpoint } from '../hooks/useEndpoint'
import { formatInnings, formatStart } from '../utils'
import { Empty, ErrorState, Spinner } from './States'

function Panel({ state, empty, children }) {
  if (state.loading) return <Spinner />
  if (state.error) return <ErrorState error={state.error} />
  if (!state.data) return <Empty label={empty} />
  return children(state.data)
}

/* ---------- Info ---------- */

export function InfoTab({ info }) {
  if (!info) return <Empty label="No match info." />
  const rows = [
    ['Match', `${info.description}, ${info.series_name}`],
    ['Format', info.format],
    ['Date', formatStart(info.start_time)],
    ['Toss', info.toss_text || (info.toss?.winner_name ? `${info.toss.winner_name} chose to ${info.toss.decision}` : null)],
    ['Venue', info.venue?.ground ? `${info.venue.ground}, ${info.venue.city || ''}` : null],
    ['Capacity', info.venue_details?.capacity],
    ['Ends', info.venue_details?.ends?.join(' / ')],
    ['Umpires', info.officials?.umpires?.join(', ')],
    ['Third umpire', info.officials?.third_umpire],
    ['Referee', info.officials?.referee],
  ].filter(([, v]) => v)

  return (
    <div className="info">
      <div className="tblwrap">
      <table className="infotbl">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}>
              <th>{k}</th>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  )
}

/* ---------- Scorecard ---------- */

export function Innings({ inn }) {
  const batters = (inn.batting || []).filter((b) => !b.did_not_bat)
  const dnb = (inn.batting || []).filter((b) => b.did_not_bat)

  return (
    <section className="inn">
      <h4 className="inn__head">
        <span>{inn.batting_team?.name || inn.batting_team?.short_name} Innings</span>
        <span className="inn__score">{formatInnings(inn)}</span>
      </h4>

      <div className="tblwrap">
      <table className="tbl">
        <thead>
          <tr>
            <th>Batter</th>
            <th>R</th>
            <th>B</th>
            <th>4s</th>
            <th>6s</th>
            <th>SR</th>
          </tr>
        </thead>
        <tbody>
          {batters.map((b) => (
            <tr key={b.player_id}>
              <td>
                <span className="tbl__name">
                  {b.name}
                  {b.captain ? ' (c)' : ''}
                  {b.keeper ? ' †' : ''}
                </span>
                <span className="tbl__sub">{b.dismissal || 'not out'}</span>
              </td>
              <td className="num strong">{b.runs}</td>
              <td className="num">{b.balls}</td>
              <td className="num">{b.fours}</td>
              <td className="num">{b.sixes}</td>
              <td className="num">{b.strike_rate}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>

      {inn.extras && (
        <p className="inn__extras">
          Extras {inn.extras.total} (b {inn.extras.byes}, lb {inn.extras.leg_byes}, w {inn.extras.wides}, nb{' '}
          {inn.extras.no_balls})
        </p>
      )}
      {dnb.length > 0 && <p className="inn__extras">Did not bat: {dnb.map((b) => b.name).join(', ')}</p>}

      {inn.bowling?.length > 0 && (
        <div className="tblwrap">
        <table className="tbl">
          <thead>
            <tr>
              <th>Bowler</th>
              <th>O</th>
              <th>M</th>
              <th>R</th>
              <th>W</th>
              <th>Econ</th>
            </tr>
          </thead>
          <tbody>
            {inn.bowling.map((b) => (
              <tr key={b.player_id}>
                <td>
                  <span className="tbl__name">{b.name}</span>
                </td>
                <td className="num">{b.overs}</td>
                <td className="num">{b.maidens}</td>
                <td className="num">{b.runs}</td>
                <td className="num strong">{b.wickets}</td>
                <td className="num">{b.economy}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </section>
  )
}

export function ScorecardTab({ matchId }) {
  const state = useEndpoint(() => getScorecard(matchId), `sc-${matchId}`)
  return (
    <Panel state={state} empty="No scorecard.">
      {(d) =>
        d.innings?.length ? (
          d.innings.map((inn) => <Innings key={inn.innings_id} inn={inn} />)
        ) : (
          <Empty label="No scorecard yet — the match has not started." />
        )
      }
    </Panel>
  )
}

/* ---------- Squads ---------- */

function PlayerRow({ p }) {
  return (
    <li className="sq__row">
      {p.image ? <img className="sq__face" src={p.image} alt="" loading="lazy" /> : <span className="sq__face" />}
      <span className="sq__name">
        {p.name}
        {p.captain ? ' (c)' : ''}
        {p.keeper ? ' (wk)' : ''}
      </span>
      <span className="sq__role">{p.role}</span>
    </li>
  )
}

export function SquadsTab({ matchId }) {
  const state = useEndpoint(() => getSquads(matchId), `sq-${matchId}`)
  return (
    <Panel state={state} empty="No squads.">
      {(d) => (
        <div className="squads">
          {(d.teams || []).map((t) => (
            <div className="sq" key={t.id}>
              <h4 className="sq__team">
                {t.image && <img className="team__flag" src={t.image} alt="" />}
                {t.name}
              </h4>
              <h5 className="sq__group">Playing XI</h5>
              <ul className="sq__list">
                {(t.players?.playing_xi || []).map((p) => (
                  <PlayerRow key={p.id} p={p} />
                ))}
              </ul>
              {t.players?.bench?.length > 0 && (
                <>
                  <h5 className="sq__group">Bench</h5>
                  <ul className="sq__list">
                    {t.players.bench.map((p) => (
                      <PlayerRow key={p.id} p={p} />
                    ))}
                  </ul>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </Panel>
  )
}

/* ---------- Overs ---------- */

export function OversTab({ matchId }) {
  const state = useEndpoint(() => getOvers(matchId), `ov-${matchId}`)
  return (
    <Panel state={state} empty="No overs yet.">
      {(d) =>
        d.items?.length ? (
          <ul className="overs">
            {d.items.map((o, i) => (
              <li className="over" key={`${o.innings_id}-${o.over}-${i}`}>
                <span className="over__no">Ov {o.over}</span>
                <span className="over__balls">{o.summary}</span>
                <span className="over__runs">{o.runs} runs</span>
                <span className="over__score">
                  {o.team} {o.score}/{o.wickets}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <Empty label="No overs yet." />
        )
      }
    </Panel>
  )
}

/* ---------- Commentary & Highlights ---------- */

function BallList({ items, emptyLabel }) {
  if (!items?.length) return <Empty label={emptyLabel} />
  return (
    <ul className="comm">
      {items.map((c, i) => {
        const wicket = (c.events || []).some((e) => String(e).includes('WICKET'))
        const boundary = (c.events || []).some((e) => e === 'FOUR' || e === 'SIX')
        return (
          <li className={`ball ${wicket ? 'ball--wkt' : ''} ${boundary ? 'ball--four' : ''}`} key={`${c.timestamp}-${i}`}>
            <span className="ball__ov">{c.over ?? '—'}</span>
            <span className="ball__text">{c.text}</span>
          </li>
        )
      })}
    </ul>
  )
}

export function CommentaryTab({ matchId }) {
  const state = useEndpoint(() => getCommentary(matchId), `cm-${matchId}`)
  return (
    <Panel state={state} empty="No commentary.">
      {(d) => <BallList items={d.items} emptyLabel="No commentary yet." />}
    </Panel>
  )
}

export function HighlightsTab({ matchId }) {
  const state = useEndpoint(() => getHighlights(matchId), `hl-${matchId}`)
  return (
    <Panel state={state} empty="No highlights.">
      {(d) => <BallList items={d.items} emptyLabel="No highlights yet." />}
    </Panel>
  )
}
