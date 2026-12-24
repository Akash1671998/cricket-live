import { useEffect, useState } from 'react'
import { credits, onCreditsChange } from '../api/client'

export function useCredits() {
  const [state, setState] = useState({ ...credits })
  useEffect(() => onCreditsChange(setState), [])
  return state
}
