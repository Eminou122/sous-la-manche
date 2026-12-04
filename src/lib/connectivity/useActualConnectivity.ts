import { useEffect, useState } from 'react'
import { classifyConnectivity, runProbe, type ActualConnectivity } from './connectivity'

const PROBE_INTERVAL_MS = 15_000

export function useActualConnectivity(): ActualConnectivity {
  const [state, setState] = useState<ActualConnectivity>('unknown')

  useEffect(() => {
    let cancelled = false
    const check = async () => {
      if (!navigator.onLine) return setState('offline')
      const probe = await runProbe()
      if (!cancelled) setState(classifyConnectivity(navigator.onLine, probe))
    }
    void check()
    const interval = setInterval(check, PROBE_INTERVAL_MS)
    window.addEventListener('online', check)
    window.addEventListener('offline', check)
    return () => {
      cancelled = true
      clearInterval(interval)
      window.removeEventListener('online', check)
      window.removeEventListener('offline', check)
    }
  }, [])

  return state
}
