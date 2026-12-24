import { STATUSES } from '../utils'

const LINKS = ['Live Scores', 'Schedule', 'Archives', 'News', 'Series', 'Teams', 'Rankings']

export function TopNav({ status, onStatus, query, onQuery, onHome }) {
  return (
    <header className="nav">
      <button className="nav__brand" onClick={onHome}>
        <span className="nav__ball" />
        <span className="nav__logo">
          cric<em>live</em>
        </span>
      </button>

      <nav className="nav__links">
        {LINKS.map((l) => {
          // The first three links map onto the status tabs; the rest are decorative
          const target = l === 'Live Scores' ? 'live' : l === 'Schedule' ? 'upcoming' : l === 'Archives' ? 'recent' : null
          return (
            <button
              key={l}
              className={`nav__link ${target && status === target ? 'nav__link--on' : ''} ${target ? '' : 'nav__link--soft'}`}
              onClick={() => target && onStatus(target)}
              disabled={!target}
              title={target ? '' : 'Not wired up yet'}
            >
              {l}
            </button>
          )
        })}
      </nav>

      <div className="nav__right">
        <input
          className="nav__search"
          placeholder="Search team, series, venue…"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
        />
      </div>
    </header>
  )
}

export function StatusTabs({ status, onStatus }) {
  return (
    <div className="statustabs">
      {STATUSES.map((s) => (
        <button key={s.id} className={`statustab ${status === s.id ? 'statustab--on' : ''}`} onClick={() => onStatus(s.id)}>
          {s.label}
        </button>
      ))}
    </div>
  )
}
