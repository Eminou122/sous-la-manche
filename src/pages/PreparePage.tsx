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
    <section className="flex flex-col gap-3">
      <div>
        <p className="eyebrow">{t('nav.prepare')}</p>
        <h1 className="mt-0.5 text-[28px] font-semibold leading-tight">{t('prepare.title')}</h1>
        <p className="mt-1 text-[15px] text-sub">{t('prepare.intro')}</p>
      </div>
      <div className="card flex items-center gap-3 p-3">
        <img src={REPRESENTATIVE_IMAGE} alt="" width={56} height={56} className="size-14 shrink-0 rounded-[10px] bg-muted p-1.5" />
        <button type="button" onClick={verify} disabled={status === 'preparing'} className="btn btn-primary flex-1">
          {t('prepare.verify')}
        </button>
      </div>
      <div role="status" aria-live="polite" data-testid="readiness" data-state={status}>
        {status === 'preparing' && <p className="animate-pulse text-sub">{t('prepare.checking')}</p>}
        {report?.ok && (
          <div className="flex items-start gap-2.5 rounded-xl bg-primary-soft p-3 text-[15px]">
            <CheckCircle2 aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-primary" />
            <p>{t('prepare.ready', { count: report.resourceCount, version: report.version })}</p>
          </div>
        )}
        {report && !report.ok && (
          <div className="flex items-start gap-2.5 rounded-xl bg-warm-soft p-3 text-[15px]">
            <ShieldAlert aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-warm" />
            <p>{t('prepare.notReady', { reason: describeFailure(report.failure, t) })}</p>
          </div>
        )}
      </div>
      {report?.ok && !active && <button type="button" onClick={start} className="btn btn-primary w-full">{t('prepare.next')}</button>}
    </section>
  )
}
