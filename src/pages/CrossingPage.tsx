import { Link } from 'react-router'
import { TrainFront } from 'lucide-react'
import { engine, useEngine, useT } from '../app/engine'
import { CROSSING_DURATION_MS, formatClock } from '../lib/crossing/session'
import { EVENTS } from '../lib/events/events'

export function CrossingPage() {
  const t = useT()
  const { session, active, completed, elapsedMs, remainingMs } = useEngine()
  const pct = (elapsedMs / CROSSING_DURATION_MS) * 100
  const next = EVENTS.find(({ id }) => !session?.events[id])
  return (
    <section>
      <p className="eyebrow">Folkestone → Coquelles</p>
      <h1 className="mt-3 text-4xl font-bold">{t('crossing.title')}</h1>
      {!session || (!active && !completed) ? (
        <div className="glass mt-6 p-6">
          <p>{t('crossing.none')}</p>
          <button type="button" onClick={engine.startCrossing} className="btn btn-primary mt-4">{t('home.start')}</button>
        </div>
      ) : completed ? (
        <div className="glass mt-6 p-6">
          <p>{t('crossing.completed')}</p>
          <Link to="/arrival" className="btn btn-primary mt-4">{t('crossing.seeArrival')}</Link>
        </div>
      ) : (
        <>
          <div className="glass mt-6 p-6 sm:p-8">
            <dl className="grid grid-cols-2 gap-6">
              <div>
                <dt className="eyebrow">{t('crossing.elapsed')}</dt>
                <dd><span role="timer" data-testid="elapsed" className="font-mono text-5xl font-semibold tabular-nums sm:text-6xl">{formatClock(elapsedMs)}</span></dd>
              </div>
              <div className="text-right">
                <dt className="eyebrow">{t('crossing.remaining')}</dt>
                <dd><span role="timer" data-testid="remaining" className="font-mono text-5xl font-semibold tabular-nums text-sand/70 sm:text-6xl">{formatClock(remainingMs)}</span></dd>
              </div>
            </dl>

            {/* Journey track: the shuttle moves from England to France, stages marked at their times. */}
            <div className="relative mt-10 mb-2 h-16">
              <div className="absolute inset-x-0 top-6 h-1.5 rounded-full bg-white/10" />
              <div className="absolute left-0 top-6 h-1.5 rounded-full bg-gradient-to-r from-cyan to-glow shadow-[0_0_14px_rgba(103,232,249,0.7)] transition-[width] duration-1000" style={{ width: `${pct}%` }} />
              {EVENTS.map(({ id, atMs }) => (
                <span key={id} aria-hidden="true" title={t(`event.${id}`)}
                  className={`absolute top-[18px] h-4 w-4 -translate-x-1/2 rounded-full border-2 ${session.events[id] ? 'border-glow bg-glow' : 'border-white/40 bg-abyss'}`}
                  style={{ left: `${(atMs / CROSSING_DURATION_MS) * 100}%` }} />
              ))}
              <TrainFront aria-hidden="true" size={22} className="absolute top-0 -translate-x-1/2 text-glow transition-[left] duration-1000" style={{ left: `${pct}%` }} />
              <div className="absolute inset-x-0 top-11 flex justify-between text-xs text-sand/70" aria-hidden="true"><span>Folkestone</span><span>Coquelles</span></div>
            </div>
            <progress className="sr-only" max={CROSSING_DURATION_MS} value={elapsedMs} aria-label={t('crossing.progress')} />
            {next && <p className="mt-2 text-sand/85">{t('crossing.next', { name: t(`event.${next.id}`), time: formatClock(next.atMs - elapsedMs) })}</p>}
          </div>

          <p className="mt-6 flex flex-wrap gap-3">
            <Link to="/crossing/museum" className="btn btn-primary">{t('crossing.museumEntry')}</Link>
            {session.events['family-break'] && (
              <Link to="/crossing/hunt" data-testid="hunt-entry" className="btn">{t('crossing.huntEntry')}</Link>
            )}
          </p>

          <h2 className="mt-10 text-xl font-semibold">{t('crossing.timeline')}</h2>
          <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {EVENTS.map(({ id, atMs }) => {
              const fired = Boolean(session.events[id])
              return (
                <li key={id} data-event={id} data-fired={fired} className={`glass flex items-center gap-3 p-3 ${fired ? 'border-glow/40' : 'opacity-75'}`}>
                  <span className={`font-mono text-sm ${fired ? 'text-glow' : ''}`}>{formatClock(atMs)}</span>
                  <span className="flex-1">{t(`event.${id}`)}</span>
                  <span className="text-xs uppercase tracking-wide">{t(fired ? 'crossing.done' : 'crossing.upcoming')}</span>
                </li>
              )
            })}
          </ol>
        </>
      )}
    </section>
  )
}
