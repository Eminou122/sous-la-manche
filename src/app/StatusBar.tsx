import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { Wifi, WifiLow, WifiOff, CircleHelp } from 'lucide-react'
import { useActualConnectivity } from '../lib/connectivity/useActualConnectivity'
import type { ActualConnectivity } from '../lib/connectivity/connectivity'
import { applyUpdate, registerServiceWorker, shouldShowUpdateBanner, watchForUpdate } from '../lib/offline/serviceWorker'
import { useEngine, useT } from './engine'

const ICONS: Record<ActualConnectivity, typeof Wifi> = { online: Wifi, degraded: WifiLow, offline: WifiOff, unknown: CircleHelp }

export function StatusBar() {
  const t = useT()
  const { pathname } = useLocation()
  const snapshot = useEngine()
  const actual = useActualConnectivity()
  const [reg, setReg] = useState<ServiceWorkerRegistration | null>(null)
  const [updateWaiting, setUpdateWaiting] = useState(false)

  useEffect(() => {
    void registerServiceWorker()?.then((r) => {
      setReg(r)
      watchForUpdate(r, () => setUpdateWaiting(true))
    })
  }, [])

  const Icon = ICONS[actual]
  const scenario = snapshot.degradedOverlay && !snapshot.override ? t('scenario.remous') : t(`scenario.${snapshot.scenario}`)
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs opacity-90">
      {/* Truthful device connectivity, independent of the simulated crossing scenario. */}
      <p role="status" data-testid="actual-connectivity" data-state={actual} className="flex items-center gap-1">
        <Icon aria-hidden="true" size={16} /> {t(`actual.${actual}`)}
      </p>
      {snapshot.session && (
        <p data-testid="scenario" data-state={snapshot.scenario} data-degraded={snapshot.degradedOverlay}>
          {t('scenario.label', { value: scenario })} {snapshot.override && t('scenario.override')}
        </p>
      )}
      {reg && shouldShowUpdateBanner(pathname, snapshot.active, updateWaiting) && (
        <p data-testid="update-available">
          {t('update.available')}{' '}
          <button type="button" className="ml-1 rounded-full bg-gold px-2 py-0.5 font-semibold text-abyss" onClick={() => applyUpdate(reg)}>
            {t('update.install')}
          </button>
        </p>
      )}
    </div>
  )
}
