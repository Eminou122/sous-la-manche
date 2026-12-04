import { Link } from 'react-router'
import { Check } from 'lucide-react'
import { engine, useEngine, useT } from '../app/engine'
import { Art } from '../app/Art'
import { CROSSING_DURATION_MS, formatClock } from '../lib/crossing/session'
import { EVENTS } from '../lib/events/events'

export function CrossingPage() {
  const t = useT()
  const { session, active, completed, elapsedMs, remainingMs } = useEngine()
  const pct = (elapsedMs / CROSSING_DURATION_MS) * 100
  const next = EVENTS.find(({ id }) => !session?.events[id])
  return (
    <section className="flex flex-col gap-3">
      <div>
        <p className="eyebrow">Folkestone → Coquelles</p>
        <h1 className="mt-0.5 text-[28px] font-semibold leading-tight">{t('crossing.title')}</h1>
      </div>
      {!session || (!active && !completed) ? (
        <div className="card overflow-hidden">
          <Art name="hero" className="w-full" />
          <div className="p-3.5">
            <p className="text-sub">{t('crossing.none')}</p>
            <button type="button" onClick={engine.startCrossing} className="btn btn-primary mt-3 w-full">{t('home.start')}</button>
          </div>
        </div>
      ) : completed ? (
        <div className="card overflow-hidden">
          <Art name="arrival" className="w-full" />
          <div className="p-3.5">
            <p>{t('crossing.completed')}</p>
            <Link to="/arrival" className="btn btn-primary mt-3 w-full">{t('crossing.seeArrival')}</Link>
          </div>
        </div>
      ) : (
        <>
          <div className="card overflow-hidden">
            <Art name="hero" className="w-full" progress={elapsedMs / CROSSING_DURATION_MS} />
            <div className="p-3.5">
              <dl className="grid grid-cols-2 gap-3">
                <div>
                  <dt className="eyebrow">{t('crossing.elapsed')}</dt>
                  <dd><span role="timer" data-testid="elapsed" className="font-mono text-3xl font-semibold tabular-nums">{formatClock(elapsedMs)}</span></dd>
                </div>
                <div className="text-right">
                  <dt className="eyebrow">{t('crossing.remaining')}</dt>
                  <dd><span role="timer" data-testid="remaining" className="font-mono text-3xl font-semibold tabular-nums text-sub">{formatClock(remainingMs)}</span></dd>
                </div>
              </dl>
              <div className="relative mt-3 h-2 rounded-full bg-muted" aria-hidden="true">
                <div className="h-full rounded-full bg-primary transition-[width] duration-1000" style={{ width: `${pct}%` }} />
                {EVENTS.map(({ id, atMs }) => (
                  <span key={id} title={t(`event.${id}`)} style={{ left: `${(atMs / CROSSING_DURATION_MS) * 100}%` }}
                    className={`absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card ${session.events[id] ? 'bg-primary' : 'bg-line'}`} />
                ))}
              </div>
              <div className="mt-1.5 flex justify-between text-xs text-sub" aria-hidden="true"><span>Folkestone</span><span>Coquelles</span></div>
              <progress className="sr-only" max={CROSSING_DURATION_MS} value={elapsedMs} aria-label={t('crossing.progress')} />
              {next && <p className="mt-3 rounded-lg bg-primary-soft px-3 py-2 text-sm">{t('crossing.next', { name: t(`event.${next.id}`), time: formatClock(next.atMs - elapsedMs) })}</p>}
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Link to="/crossing/museum" className="btn btn-primary flex-1">{t('crossing.museumEntry')}</Link>
            {session.events['family-break'] && (
              <Link to="/crossing/hunt" data-testid="hunt-entry" className="btn flex-1">{t('crossing.huntEntry')}</Link>
            )}
          </div>

          <h2 className="mt-1 text-[15px] font-semibold">{t('crossing.timeline')}</h2>
          <ol className="card divide-y divide-line">
            {EVENTS.map(({ id, atMs }) => {
              const fired = Boolean(session.events[id])
              return (
                <li key={id} data-event={id} data-fired={fired} className="flex items-center gap-3 px-3.5 py-2.5 text-sm">
                  <span className={`font-mono tabular-nums ${fired ? 'text-primary' : 'text-sub'}`}>{formatClock(atMs)}</span>
                  <span className={`flex-1 ${fired ? 'font-medium' : 'text-sub'}`}>{t(`event.${id}`)}</span>
                  <span className={`badge ${fired ? 'border-transparent bg-primary-soft text-primary' : 'text-sub'}`}>
                    {fired && <Check aria-hidden="true" size={12} />}{t(fired ? 'crossing.done' : 'crossing.upcoming')}
                  </span>
                </li>
              )
            })}
          </ol>
        </>
      )}
    </section>
  )
}
