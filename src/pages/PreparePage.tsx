import { useState } from 'react'
import { useNavigate } from 'react-router'
import { CheckCircle2, ShieldAlert } from 'lucide-react'
import { describeFailure, verifyOfflineReadiness, REPRESENTATIVE_IMAGE, type OfflineReadiness, type ReadinessReport } from '../lib/offline/readiness'
import { engine, useEngine, useT } from '../app/engine'

export function PreparePage() {
  const t = useT()
  const navigate = useNavigate()
  const { active } = useEngine()
  const [status, setStatus] = useState<OfflineReadiness>('not-prepared')
  const [report, setReport] = useState<ReadinessReport | null>(null)

  const verify = async () => {
    setStatus('preparing')
    const result = await verifyOfflineReadiness()
    setReport(result)
    setStatus(result.ok ? 'ready' : 'error')
  }
  const start = () => {
    engine.startCrossing()
    navigate('/crossing')
  }

  return (
    <section className="mx-auto max-w-2xl">
      <p className="eyebrow">01 · {t('nav.prepare')}</p>
      <h1 className="mt-3 text-4xl font-bold">{t('prepare.title')}</h1>
      <p className="mt-3 text-lg text-sand/85">{t('prepare.intro')}</p>
      <div className="glass mt-8 flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center">
        <img src={REPRESENTATIVE_IMAGE} alt="" width={64} height={64} className="rounded-xl bg-sand/90 p-2" />
        <button type="button" onClick={verify} disabled={status === 'preparing'} className="btn btn-primary">
          {t('prepare.verify')}
        </button>
      </div>
      <div role="status" aria-live="polite" data-testid="readiness" data-state={status} className="mt-6">
        {status === 'preparing' && <p className="animate-pulse">{t('prepare.checking')}</p>}
        {report?.ok && (
          <div className="glass flex items-start gap-3 border-glow/40 p-5">
            <CheckCircle2 aria-hidden="true" className="mt-0.5 shrink-0 text-glow" />
            <p>{t('prepare.ready', { count: report.resourceCount, version: report.version })}</p>
          </div>
        )}
        {report && !report.ok && (
          <div className="glass flex items-start gap-3 border-gold/50 p-5">
            <ShieldAlert aria-hidden="true" className="mt-0.5 shrink-0 text-gold" />
            <p>{t('prepare.notReady', { reason: describeFailure(report.failure, t) })}</p>
          </div>
        )}
      </div>
      {report?.ok && !active && <button type="button" onClick={start} className="btn btn-primary mt-6">{t('prepare.next')}</button>}
    </section>
  )
}
