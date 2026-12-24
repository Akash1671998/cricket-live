import { useRail } from '../hooks/useRail'
import { shortStatus } from '../utils'

/** Cricbuzz-style dark strip: every match of the current tab, scrollable and never filtered. */
export function MatchStrip({ matches, selectedId, onOpen }) {
  const { ref, atStart, atEnd, sync, scrollBy } = useRail(matches, { wheel: true })

  return (
    <div className="strip">
      <span className="strip__label">Matches</span>

      <div className="strip__scroller">
        {!atStart && (
          <button className="strip__arrow strip__arrow--left" onClick={() => scrollBy(-1, 0.7, 200)} aria-label="Scroll left">
            ‹
          </button>
        )}

        <div className="strip__rail" ref={ref} onScroll={sync}>
          {matches.length === 0 && <span className="strip__empty">No matches</span>}
          {matches.map((m) => (
            <button
              key={m.match_id}
              className={`pill ${selectedId === m.match_id ? 'pill--on' : ''}`}
              onClick={() => onOpen(m.match_id)}
              title={`${m.team1?.name} vs ${m.team2?.name} — ${m.status || ''}`}
            >
              <span className="pill__teams">
                {m.team1?.short_name} vs {m.team2?.short_name}
              </span>
              <span className="pill__status">{shortStatus(m)}</span>
            </button>
          ))}
        </div>

        {!atEnd && (
          <button className="strip__arrow strip__arrow--right" onClick={() => scrollBy(1, 0.7, 200)} aria-label="Scroll right">
            ›
          </button>
        )}
      </div>

      <span className="strip__count">{matches.length}</span>
    </div>
  )
}
