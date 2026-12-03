import { useState } from 'react'
import { describeFailure, verifyOfflineReadiness, REPRESENTATIVE_IMAGE, type OfflineReadiness, type ReadinessReport } from '../lib/offline/readiness'

export function PreparePage() {
  const [status, setStatus] = useState<OfflineReadiness>('not-prepared')
  const [report, setReport] = useState<ReadinessReport | null>(null)

  const verify = async () => {
    setStatus('preparing')
    const result = await verifyOfflineReadiness()
    setReport(result)
    setStatus(result.ok ? 'ready' : 'error')
  }

  return (
    <section>
      <h1 className="text-2xl font-bold">Préparer la traversée</h1>
      <p className="mt-2">Vérifie que l’application fonctionnera sans connexion. Le contenu du musée arrivera au Milestone 3.</p>
      <img src={REPRESENTATIVE_IMAGE} alt="" width={64} height={64} className="mt-4" />
      <button type="button" onClick={verify} disabled={status === 'preparing'} className="mt-4 rounded bg-navy px-4 py-2 text-sand disabled:opacity-60">
        Vérifier la disponibilité hors ligne
      </button>
      <div role="status" aria-live="polite" data-testid="readiness" data-state={status} className="mt-4">
        {status === 'preparing' && <p>Vérification en cours…</p>}
        {report?.ok && <p>Prêt hors ligne : {report.resourceCount} ressources vérifiées (version {report.version}).</p>}
        {report && !report.ok && <p>Pas prêt : {describeFailure(report.failure)}</p>}
      </div>
    </section>
  )
}
