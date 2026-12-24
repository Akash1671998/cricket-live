import { useRail } from '../hooks/useRail'

/** Horizontal rail with both-direction arrows; arrows hide at each end. */
export function Carousel({ children }) {
  const { ref, atStart, atEnd, sync, scrollBy } = useRail(children)

  return (
    <div className="rail">
      {!atStart && (
        <button className="rail__arrow rail__arrow--left" onClick={() => scrollBy(-1)} aria-label="Scroll left">
          ‹
        </button>
      )}
      <div className="rail__track" ref={ref} onScroll={sync}>
        {children}
      </div>
      {!atEnd && (
        <button className="rail__arrow rail__arrow--right" onClick={() => scrollBy(1)} aria-label="Scroll right">
          ›
        </button>
      )}
    </div>
  )
}
