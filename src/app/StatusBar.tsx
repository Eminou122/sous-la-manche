import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { Wifi, WifiLow, WifiOff, CircleHelp, TrainFront } from 'lucide-react'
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
  const actualFull = t(`actual.${actual}`)
  const scenarioFull = `${t('scenario.label', { value: scenario })}${snapshot.override ? ` ${t('scenario.override')}` : ''}`
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      {/* Truthful device connectivity, independent of the simulated crossing scenario.
          Short text on screen so both fit one row on a phone; the full sentence for screen readers and on hover. */}
      <p role="status" data-testid="actual-connectivity" data-state={actual} className="badge" title={actualFull}>
        <span aria-hidden="true" className={`size-[7px] rounded-full ${DOTS[actual]}`} />
        <Icon aria-hidden="true" size={14} className="text-sub" />
        <span aria-hidden="true" className="sm:hidden">{t(`actual.short.${actual}`)}</span>
        <span className="max-sm:sr-only">{actualFull}</span>
      </p>
      {snapshot.session && (
        <p data-testid="scenario" data-state={snapshot.scenario} data-degraded={snapshot.degradedOverlay} className="badge text-sub" title={scenarioFull}>
          <TrainFront aria-hidden="true" size={14} />
          <span aria-hidden="true" className="sm:hidden">{t('scenario.short', { value: scenario })}{snapshot.override && ' *'}</span>
          <span className="max-sm:sr-only">{scenarioFull}</span>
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
