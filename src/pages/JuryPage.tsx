import { useEffect } from 'react'
import { Link } from 'react-router'
import { ExternalLink, Gauge, Radio, Timer, Zap } from 'lucide-react'
import { engine, useEngine, useT } from '../app/engine'
import { CROSSING_DURATION_MS, formatClock } from '../lib/crossing/session'
import { EVENTS } from '../lib/events/events'
import { MULTIPLIERS } from '../lib/jury/juryClock'
import type { ConnectivityScenario } from '../lib/connectivity/connectivity'

const JURY_TICK_MS = 250
const OVERRIDES: (ConnectivityScenario | null)[] = [null, 'connected', 'degraded', 'offline']

export function JuryPage() {
  const t = useT()
  const snapshot = useEngine()
  const { session, active, completed, jury, progress } = snapshot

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
  const card = 'glass p-5 sm:p-6'
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{t('jury.eyebrow')}</p>
          <h1 className="mt-3 text-4xl font-bold">{t('jury.title')}</h1>
          <p className="mt-3 max-w-3xl text-sand/85">{t('jury.intro')}</p>
        </div>
        <Link to="/crossing" target="_blank" className="btn">{t('jury.openPassenger')} <ExternalLink aria-hidden="true" size={16} /></Link>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        <section className={`${card} lg:col-span-2`}>
          <h2 className="flex items-center gap-2 text-lg font-semibold"><Gauge aria-hidden="true" size={20} className="text-glow" /> {t('jury.passenger')}</h2>
          <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3" data-testid="jury-status" data-status={status.split('.').pop()}>
            <div><dt className="eyebrow">{t('jury.status')}</dt><dd className="mt-1 font-semibold">{t(status)}</dd></div>
            <div><dt className="eyebrow">{t('crossing.elapsed')}</dt><dd className="mt-1 font-mono text-2xl" data-testid="jury-elapsed">{formatClock(snapshot.elapsedMs)}</dd></div>
            <div><dt className="eyebrow">{t('crossing.remaining')}</dt><dd className="mt-1 font-mono text-2xl">{formatClock(snapshot.remainingMs)}</dd></div>
            <div><dt className="eyebrow">{t('jury.language')}</dt><dd className="mt-1">{snapshot.language === 'fr' ? 'Français' : 'English'}</dd></div>
            <div><dt className="eyebrow">{t('jury.scenario')}</dt><dd className="mt-1" data-testid="jury-scenario" data-state={snapshot.scenario}>{t(`scenario.${snapshot.scenario}`)}</dd></div>
            <div><dt className="eyebrow">{t('jury.museum')}</dt><dd className="mt-1" data-testid="jury-museum">{t('jury.museumValue', { rooms: progress.visited.length, clues: progress.solved })}</dd></div>
          </dl>
          <div className="mt-4 h-1.5 rounded-full bg-white/10" aria-hidden="true">
            <div className="h-full rounded-full bg-glow transition-[width] duration-300" style={{ width: `${(snapshot.elapsedMs / CROSSING_DURATION_MS) * 100}%` }} />
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            {!active && <button type="button" onClick={engine.startCrossing} className="btn btn-primary">{t('jury.start')}</button>}
            <button type="button" onClick={engine.terminate} disabled={!active} className="btn">{t('jury.terminate')}</button>
          </div>
        </section>

        <section className={card}>
          <h2 className="flex items-center gap-2 text-lg font-semibold"><Timer aria-hidden="true" size={20} className="text-glow" /> {t('jury.clock')}</h2>
          <p className="mt-2 text-sm text-sand/80">{t('jury.clock.help')}</p>
          <p className="mt-4">
            {t('jury.clock.time')} <span className="font-mono text-3xl text-glow" data-testid="jury-clock">{formatClock(jury.virtualElapsedMs)}</span>{' '}
            <span className="text-sm">({t(jury.running ? 'jury.clock.running' : 'jury.clock.paused')})</span>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {MULTIPLIERS.map((m) => (
              <button key={m} type="button" aria-pressed={jury.multiplier === m} onClick={() => engine.jury.setMultiplier(m)}
                className={`btn min-h-0 py-1.5 ${jury.multiplier === m ? 'btn-primary' : ''}`}>
                {t('jury.clock.speed', { n: m })}
              </button>
            ))}
          </div>
          <button type="button" onClick={engine.jury.reset} className="btn mt-3 min-h-0 py-1.5 text-sm">{t('jury.clock.reset')}</button>
        </section>

        <section className={`${card} lg:col-span-2`}>
          <h2 className="flex items-center gap-2 text-lg font-semibold"><Zap aria-hidden="true" size={20} className="text-glow" /> {t('jury.events')}</h2>
          <table className="mt-3 w-full text-left text-sm">
            <thead className="text-sand/70">
              <tr><th scope="col" className="py-2">{t('jury.event')}</th><th scope="col">{t('jury.scheduled')}</th><th scope="col">{t('jury.state')}</th><th scope="col"><span className="sr-only">{t('jury.action')}</span></th></tr>
            </thead>
            <tbody>
              {EVENTS.map(({ id, atMs }) => {
                const record = session?.events[id]
                const name = t(`event.${id}`)
                return (
                  <tr key={id} data-event={id} data-fired={Boolean(record)} className="border-t border-white/10">
                    <th scope="row" className="py-2.5 font-medium">{name}</th>
                    <td className="font-mono">{formatClock(atMs)}</td>
                    <td className={record ? 'text-glow' : 'text-sand/70'}>{record ? t(record.superseded ? 'jury.superseded' : 'jury.fired', { source: t(`jury.source.${record.source}`) }) : t('jury.pending')}</td>
                    <td className="text-right">
                      <button type="button" disabled={!active || Boolean(record)} onClick={() => engine.triggerEvent(id)} aria-label={t('jury.trigger', { name })}
                        className="btn min-h-0 px-3 py-1">▶</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>

        <fieldset className={card}>
          <legend className="sr-only">{t('jury.override')}</legend>
          <h2 aria-hidden="true" className="flex items-center gap-2 text-lg font-semibold"><Radio size={20} className="text-glow" /> {t('jury.override')}</h2>
          <div className="mt-3 flex flex-col gap-2">
            {OVERRIDES.map((value) => (
              <label key={value ?? 'none'} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/5">
                <input type="radio" name="override" className="accent-glow" checked={snapshot.override === value} onChange={() => engine.setOverride(value)} />
                {value ? t(`scenario.${value}`) : t('jury.override.none')}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </section>
  )
}
