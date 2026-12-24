import { useCallback, useEffect, useRef, useState } from 'react'

/** Shared horizontal-scroll state: tracks both ends so arrows can hide. */
export function useRail(deps, { wheel = false } = {}) {
  const ref = useRef(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(true)

  const sync = useCallback(() => {
    const el = ref.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setAtStart(el.scrollLeft <= 2)
    // A 2px slack keeps the arrow from flickering on fractional widths
    setAtEnd(el.scrollLeft >= max - 2)
  }, [])

  useEffect(() => {
    sync()
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(sync)
    ro.observe(el)
    return () => ro.disconnect()
  }, [sync, deps])

  useEffect(() => {
    if (!wheel) return
    const el = ref.current
    if (!el) return
    const onWheel = (e) => {
      // Only steal the wheel while there is somewhere to scroll sideways
      if (el.scrollWidth <= el.clientWidth) return
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
      e.preventDefault()
      el.scrollLeft += e.deltaY
      sync()
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [wheel, sync])

  const scrollBy = useCallback((dir, ratio = 0.8, min = 260) => {
    const el = ref.current
    if (!el) return
    el.scrollBy({ left: dir * Math.max(el.clientWidth * ratio, min), behavior: 'smooth' })
  }, [])

  return { ref, atStart, atEnd, sync, scrollBy }
}
