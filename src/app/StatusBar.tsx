import { useEffect, useState } from 'react'
import { Wifi, WifiLow, WifiOff, CircleHelp } from 'lucide-react'
import { useActualConnectivity } from '../lib/connectivity/useActualConnectivity'
import type { ActualConnectivity } from '../lib/connectivity/connectivity'
import { applyUpdate, registerServiceWorker, watchForUpdate } from '../lib/offline/serviceWorker'

const LABELS: Record<ActualConnectivity, { text: string; Icon: typeof Wifi }> = {
  online: { text: 'Connexion réelle : en ligne', Icon: Wifi },
  degraded: { text: 'Connexion réelle : instable', Icon: WifiLow },
  offline: { text: 'Connexion réelle : hors ligne', Icon: WifiOff },
  unknown: { text: 'Connexion réelle : vérification…', Icon: CircleHelp },
}

export function StatusBar() {
  const actual = useActualConnectivity()
  const [reg, setReg] = useState<ServiceWorkerRegistration | null>(null)
  const [updateWaiting, setUpdateWaiting] = useState(false)

  useEffect(() => {
    void registerServiceWorker()?.then((r) => {
      setReg(r)
      watchForUpdate(r, () => setUpdateWaiting(true))
    })
  }, [])

  const { text, Icon } = LABELS[actual]
  return (
    <div className="mt-2 flex flex-wrap items-center gap-4 text-sm">
      <p role="status" data-testid="actual-connectivity" data-state={actual} className="flex items-center gap-1">
        <Icon aria-hidden="true" size={16} /> {text}
      </p>
      {updateWaiting && reg && (
        <p data-testid="update-available">
          Mise à jour disponible.{' '}
          <button type="button" className="underline" onClick={() => applyUpdate(reg)}>
            Installer
          </button>
        </p>
      )}
    </div>
  )
}
