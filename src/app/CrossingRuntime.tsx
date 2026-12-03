import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { engine, useEngine, useT } from './engine'
import { LANGUAGE_EVENTS, type Lang } from '../lib/localization/language'
import type { EventId } from '../lib/events/events'

/** Notices and the language undo stay available for this long. */
export const UNDO_WINDOW_MS = 10_000
const SHAKE_MS = 500
const TICK_MS = 1_000

type Notice = { key: string; id: EventId; undoTo?: Lang }

/** Drives the passenger clock and turns newly observed events into effects (notices, shake, arrival). */
export function CrossingRuntime() {
  const snapshot = useEngine()
  const t = useT()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const pathnameRef = useRef(pathname)
  const [notices, setNotices] = useState<Notice[]>([])

  useEffect(() => {
    pathnameRef.current = pathname
  }, [pathname])

  useEffect(() => {
    document.documentElement.lang = snapshot.language
  }, [snapshot.language])

  useEffect(() => {
    const timers = new Set<ReturnType<typeof setTimeout>>()
    const later = (fn: () => void, ms: number) => timers.add(setTimeout(fn, ms))

    const offEvent = engine.onEvent((event) => {
      if (event.id === 'arrival' && pathnameRef.current !== '/jury') navigate('/arrival')
      if (event.silent) return
      const switched = LANGUAGE_EVENTS[event.id] !== undefined && event.previousLanguage !== event.language
      const notice: Notice = { key: `${event.id}:${event.record.at}`, id: event.id, undoTo: switched ? event.previousLanguage : undefined }
      setNotices((current) => [...current.filter((n) => n.id !== event.id), notice])
      later(() => setNotices((current) => current.filter((n) => n !== notice)), UNDO_WINDOW_MS)
      if (event.id === 'remous') {
        // CSS applies the animation only without prefers-reduced-motion.
        document.documentElement.classList.add('slm-shake')
        later(() => document.documentElement.classList.remove('slm-shake'), SHAKE_MS)
      }
    })
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key.startsWith('slm.')) engine.refresh()
    }
    window.addEventListener('storage', onStorage)
    engine.tick()
    const interval = setInterval(engine.tick, TICK_MS)
    return () => {
      offEvent()
      window.removeEventListener('storage', onStorage)
      clearInterval(interval)
      timers.forEach(clearTimeout)
      document.documentElement.classList.remove('slm-shake')
    }
  }, [navigate])

  const undo = (notice: Notice) => {
    engine.setLanguage(notice.undoTo!)
    setNotices((current) => current.filter((n) => n !== notice))
  }

  return (
    <>
      {snapshot.clockWarning && (
        <p role="alert" data-testid="clock-warning" className="mt-2 rounded-xl border border-gold/60 bg-gold/10 p-2 text-sm">
          {t('clock.warning')}
        </p>
      )}
      <section aria-label={t('notices.label')} className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-xl">
        <div role="status" aria-live="polite" data-testid="notices" className="flex flex-col gap-2">
          {notices.map((notice) => (
            <div key={notice.key} data-event={notice.id} className="rise rounded-2xl border border-glow/40 bg-abyss/95 p-4 text-sand shadow-[0_0_40px_-10px_rgba(103,232,249,0.6)] backdrop-blur">
              <p>{t(`notice.${notice.id}`)}</p>
              {notice.undoTo && (
                <button type="button" onClick={() => undo(notice)} className="btn btn-primary mt-3 min-h-0 py-1.5 text-sm">
                  {t(notice.undoTo === 'fr' ? 'undo.fr' : 'undo.en')}
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
      {snapshot.degradedOverlay && (
        <div data-testid="degraded-overlay" className="pointer-events-none fixed inset-x-0 top-0 z-40 bg-amber-200 p-2 text-center font-semibold text-navy">
          {t('overlay.degraded')}
        </div>
      )}
    </>
  )
}
