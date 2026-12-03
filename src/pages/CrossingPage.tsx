import { Link } from 'react-router'
import { engine, useEngine, useT } from '../app/engine'
import { CROSSING_DURATION_MS, formatClock } from '../lib/crossing/session'
import { EVENTS } from '../lib/events/events'

export function CrossingPage() {
  const t = useT()
  const { session, active, completed, elapsedMs, remainingMs } = useEngine()
  return (
    <section>
      <h1 className="text-2xl font-bold">{t('crossing.title')}</h1>
      {!session || (!active && !completed) ? (
        <>
          <p className="mt-2">{t('crossing.none')}</p>
          <button type="button" onClick={engine.startCrossing} className="mt-4 rounded border border-current bg-navy px-4 py-2 text-sand">{t('home.start')}</button>
        </>
      ) : completed ? (
        <p className="mt-2">{t('crossing.completed')} <Link to="/arrival" className="underline">{t('crossing.seeArrival')}</Link></p>
      ) : (
        <>
          <dl className="mt-4 grid grid-cols-2 gap-2">
            <dt>{t('crossing.elapsed')}</dt>
            <dd><span role="timer" data-testid="elapsed" className="font-mono">{formatClock(elapsedMs)}</span></dd>
            <dt>{t('crossing.remaining')}</dt>
            <dd><span role="timer" data-testid="remaining" className="font-mono">{formatClock(remainingMs)}</span></dd>
          </dl>
          <progress className="mt-2 w-full" max={CROSSING_DURATION_MS} value={elapsedMs} aria-label={t('crossing.progress')} />
          {session.events['family-break'] && (
            <p className="mt-4"><Link to="/crossing/hunt" data-testid="hunt-entry" className="underline">{t('crossing.huntEntry')}</Link></p>
          )}
          <h2 className="mt-6 text-lg font-semibold">{t('crossing.timeline')}</h2>
          <ol className="mt-2">
            {EVENTS.map(({ id, atMs }) => (
              <li key={id} data-event={id} data-fired={Boolean(session.events[id])}>
                <span className="font-mono">{formatClock(atMs)}</span> {t(`event.${id}`)} — {t(session.events[id] ? 'crossing.done' : 'crossing.upcoming')}
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  )
}
