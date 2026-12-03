import { useEffect } from 'react'
import { engine, useEngine, useT } from '../app/engine'
import { formatClock } from '../lib/crossing/session'
import { EVENTS } from '../lib/events/events'
import { MULTIPLIERS } from '../lib/jury/juryClock'
import type { ConnectivityScenario } from '../lib/connectivity/connectivity'

const JURY_TICK_MS = 250
const OVERRIDES: (ConnectivityScenario | null)[] = [null, 'connected', 'degraded', 'offline']

export function JuryPage() {
  const t = useT()
  const snapshot = useEngine()
  const { session, active, completed, jury } = snapshot

  // The demo clock runs only while this route is mounted and the document is visible.
  useEffect(() => {
    const sync = () => (document.visibilityState === 'visible' ? engine.jury.resume() : engine.jury.pause())
    sync()
    const interval = setInterval(engine.jury.tick, JURY_TICK_MS)
    document.addEventListener('visibilitychange', sync)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', sync)
      engine.jury.pause()
    }
  }, [])

  const status = active ? 'jury.status.active' : completed ? 'jury.status.completed' : 'jury.status.none'
  return (
    <section>
      <h1 className="text-2xl font-bold">{t('jury.title')}</h1>

      <h2 className="mt-6 text-lg font-semibold">{t('jury.passenger')}</h2>
      <dl className="mt-2 grid grid-cols-2 gap-1" data-testid="jury-status" data-status={status.split('.').pop()}>
        <dt>{t('jury.status')}</dt>
        <dd>{t(status)}</dd>
        <dt>{t('crossing.elapsed')}</dt>
        <dd className="font-mono" data-testid="jury-elapsed">{formatClock(snapshot.elapsedMs)}</dd>
        <dt>{t('crossing.remaining')}</dt>
        <dd className="font-mono">{formatClock(snapshot.remainingMs)}</dd>
        <dt>{t('jury.language')}</dt>
        <dd>{snapshot.language === 'fr' ? 'Français' : 'English'}</dd>
        <dt>{t('jury.scenario')}</dt>
        <dd data-testid="jury-scenario" data-state={snapshot.scenario}>{t(`scenario.${snapshot.scenario}`)}</dd>
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        {!active && <button type="button" onClick={engine.startCrossing} className="rounded border border-current px-3 py-1">{t('jury.start')}</button>}
        <button type="button" onClick={engine.terminate} disabled={!active} className="rounded border border-current px-3 py-1 disabled:opacity-60">{t('jury.terminate')}</button>
      </div>

      <h2 className="mt-6 text-lg font-semibold">{t('jury.events')}</h2>
      <table className="mt-2 w-full text-left text-sm">
        <thead>
          <tr><th scope="col">{t('jury.event')}</th><th scope="col">{t('jury.scheduled')}</th><th scope="col">{t('jury.state')}</th><th scope="col">{t('jury.action')}</th></tr>
        </thead>
        <tbody>
          {EVENTS.map(({ id, atMs }) => {
            const record = session?.events[id]
            const name = t(`event.${id}`)
            return (
              <tr key={id} data-event={id} data-fired={Boolean(record)}>
                <th scope="row" className="font-normal">{name}</th>
                <td className="font-mono">{formatClock(atMs)}</td>
                <td>{record ? t(record.superseded ? 'jury.superseded' : 'jury.fired', { source: t(`jury.source.${record.source}`) }) : t('jury.pending')}</td>
                <td>
                  <button type="button" disabled={!active || Boolean(record)} onClick={() => engine.triggerEvent(id)} aria-label={t('jury.trigger', { name })}
                    className="rounded border border-current px-2 py-0.5 disabled:opacity-60">▶</button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      <fieldset className="mt-6">
        <legend className="text-lg font-semibold">{t('jury.override')}</legend>
        {OVERRIDES.map((value) => (
          <label key={value ?? 'none'} className="mr-4 inline-flex items-center gap-1">
            <input type="radio" name="override" checked={snapshot.override === value} onChange={() => engine.setOverride(value)} />
            {value ? t(`scenario.${value}`) : t('jury.override.none')}
          </label>
        ))}
      </fieldset>

      <h2 className="mt-6 text-lg font-semibold">{t('jury.clock')}</h2>
      <p className="text-sm">{t('jury.clock.help')}</p>
      <p className="mt-2">
        {t('jury.clock.time')} <span className="font-mono" data-testid="jury-clock">{formatClock(jury.virtualElapsedMs)}</span>{' '}
        ({t(jury.running ? 'jury.clock.running' : 'jury.clock.paused')})
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {MULTIPLIERS.map((m) => (
          <button key={m} type="button" aria-pressed={jury.multiplier === m} onClick={() => engine.jury.setMultiplier(m)}
            className={`rounded border border-current px-3 py-1 ${jury.multiplier === m ? 'font-bold' : ''}`}>
            {t('jury.clock.speed', { n: m })}
          </button>
        ))}
        <button type="button" onClick={engine.jury.reset} className="rounded border border-current px-3 py-1">{t('jury.clock.reset')}</button>
      </div>
    </section>
  )
}
