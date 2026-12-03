import { useState } from 'react'
import { describeFailure, verifyOfflineReadiness, REPRESENTATIVE_IMAGE, type OfflineReadiness, type ReadinessReport } from '../lib/offline/readiness'
import { useT } from '../app/engine'

export function PreparePage() {
  const t = useT()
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
      <h1 className="text-2xl font-bold">{t('prepare.title')}</h1>
      <p className="mt-2">{t('prepare.intro')}</p>
      <img src={REPRESENTATIVE_IMAGE} alt="" width={64} height={64} className="mt-4" />
      <button type="button" onClick={verify} disabled={status === 'preparing'} className="mt-4 rounded border border-current bg-navy px-4 py-2 text-sand disabled:opacity-60">
        {t('prepare.verify')}
      </button>
      <div role="status" aria-live="polite" data-testid="readiness" data-state={status} className="mt-4">
        {status === 'preparing' && <p>{t('prepare.checking')}</p>}
        {report?.ok && <p>{t('prepare.ready', { count: report.resourceCount, version: report.version })}</p>}
        {report && !report.ok && <p>{t('prepare.notReady', { reason: describeFailure(report.failure, t) })}</p>}
      </div>
    </section>
  )
}
