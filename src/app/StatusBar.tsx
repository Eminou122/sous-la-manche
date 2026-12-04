import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { Wifi, WifiLow, WifiOff, CircleHelp } from 'lucide-react'
import { useActualConnectivity } from '../lib/connectivity/useActualConnectivity'
import type { ActualConnectivity } from '../lib/connectivity/connectivity'
import { applyUpdate, registerServiceWorker, shouldShowUpdateBanner, watchForUpdate } from '../lib/offline/serviceWorker'
import { useEngine, useT } from './engine'

const ICONS: Record<ActualConnectivity, typeof Wifi> = { online: Wifi, degraded: WifiLow, offline: WifiOff, unknown: CircleHelp }
const DOTS: Record<ActualConnectivity, string> = { online: 'bg-ok', degraded: 'bg-signal', offline: 'bg-sub', unknown: 'bg-line' }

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
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      {/* Truthful device connectivity, independent of the simulated crossing scenario. */}
      <p role="status" data-testid="actual-connectivity" data-state={actual} className="badge">
        <span aria-hidden="true" className={`size-[7px] rounded-full ${DOTS[actual]}`} />
        <Icon aria-hidden="true" size={14} className="text-sub" /> {t(`actual.${actual}`)}
      </p>
      {snapshot.session && (
        <p data-testid="scenario" data-state={snapshot.scenario} data-degraded={snapshot.degradedOverlay} className="badge text-sub">
          {t('scenario.label', { value: scenario })} {snapshot.override && t('scenario.override')}
        </p>
      )}
      {reg && shouldShowUpdateBanner(pathname, snapshot.active, updateWaiting) && (
        <p data-testid="update-available" className="badge border-warm/40 bg-warm-soft">
          {t('update.available')}{' '}
          <button type="button" className="-mr-1.5 rounded-full bg-primary px-2 py-0.5 font-semibold text-primary-fg" onClick={() => applyUpdate(reg)}>
            {t('update.install')}
          </button>
        </p>
      )}
    </div>
  )
}
