import { useCallback, useEffect, useRef, useState } from 'react'
import { getMatches } from '../api/cricbuzz'

/** Loads a match list and re-fetches on an opt-in interval, pausing while the tab is hidden. */
export function useMatches(status, refreshMs) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updatedAt, setUpdatedAt] = useState(null)
  const reqId = useRef(0)

  const load = useCallback(
    async (force = false) => {
      const id = ++reqId.current
      setLoading(true)
      setError(null)
      try {
        const { data: res } = await getMatches({ status, force })
        if (id !== reqId.current) return
        setData(res)
        setUpdatedAt(Date.now())
      } catch (e) {
        if (id !== reqId.current) return
        setError(e)
      } finally {
        if (id === reqId.current) setLoading(false)
      }
    },
    [status],
  )

  useEffect(() => {
    load(false)
  }, [load])

  useEffect(() => {
    if (!refreshMs) return
    const tick = () => {
      // Polling a hidden tab only burns credits nobody is reading
      if (document.visibilityState === 'visible') load(true)
    }
    const timer = setInterval(tick, refreshMs)
    return () => clearInterval(timer)
  }, [refreshMs, load])

  return { data, error, loading, updatedAt, reload: () => load(true) }
}
