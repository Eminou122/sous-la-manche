import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { engine, useEngine, useT } from './engine'
import { LANGUAGE_EVENTS, type Lang } from '../lib/localization/language'
import type { EventId } from '../lib/events/events'
import type { ArtName } from './artwork'
import { Art } from './Art'
import { buzz } from './buzz'
import { useActualConnectivity } from '../lib/connectivity/useActualConnectivity'

/** Notices and the language undo stay available for this long. */
export const UNDO_WINDOW_MS = 10_000
const SHAKE_MS = 500
const TICK_MS = 1_000

const EVENT_ART: Record<EventId, ArtName> = { remous: 'remous', tunnel: 'tunnel', 'british-control': 'language', 'french-return': 'language', 'family-break': 'family', arrival: 'arrival' }

type Notice = { key: string; id: EventId; undoTo?: Lang }

/** Drives the passenger clock and turns newly observed events into effects (notices, shake, arrival). */
export function CrossingRuntime() {
  const snapshot = useEngine()
  const t = useT()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const pathnameRef = useRef(pathname)
  const [notices, setNotices] = useState<Notice[]>([])
  const actual = useActualConnectivity()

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
        // Phones also feel the turbulence, unless the visitor asked for less motion.
        if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) buzz([60, 40, 60, 40, 90])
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

  const dismiss = (notice: Notice) => setNotices((current) => current.filter((n) => n !== notice))

  const play = (notice: Notice) => {
    dismiss(notice)
    navigate('/crossing/hunt')
  }

  return (
    <>
      {actual === 'offline' && (
        <p role="status" data-testid="offline-banner" className="mt-3 rounded-xl border border-line bg-primary-soft p-3 text-sm">
          {t('offline.banner')}
        </p>
      )}
      {snapshot.clockWarning && (
        <p role="alert" data-testid="clock-warning" className="mt-3 rounded-xl border border-warm/40 bg-warm-soft p-3 text-sm text-warm">
          {t('clock.warning')}
        </p>
      )}
      <section aria-label={t('notices.label')} className="pointer-events-none fixed inset-x-3 bottom-[76px] z-40 mx-auto max-w-md md:right-4 md:left-auto md:w-96">
        <div role="status" aria-live="polite" data-testid="notices" className="flex flex-col gap-2">
          {notices.map((notice) => {
            const lang = LANGUAGE_EVENTS[notice.id]
            return (
              <div key={notice.key} data-event={notice.id} className="card rise pointer-events-auto overflow-hidden shadow-[0_18px_50px_-20px_rgb(0_0_0/0.45)]">
                <div className="flex justify-center bg-muted px-4 pt-3 md:hidden">
                  <Art name={EVENT_ART[notice.id]} className="w-full max-w-[220px]"
                    from={lang === 'en' ? 'Bonjour' : 'Hello'} to={lang === 'en' ? 'Hello' : 'Bonjour'} />
                </div>
                <div className="p-4 md:p-3">
                  <p className="text-[17px] font-semibold tracking-tight">{t(`event.${notice.id}`)}</p>
                  <p className="mt-1 text-sm text-sub">{t(`notice.${notice.id}`)}</p>
                  <div className="mt-3 flex gap-2">
                    {notice.undoTo && (
                      <button type="button" onClick={() => undo(notice)} className="btn flex-1 text-sm">
                        {t(notice.undoTo === 'fr' ? 'undo.fr' : 'undo.en')}
                      </button>
                    )}
                    {notice.id === 'family-break' && pathname !== '/crossing/hunt' && pathname !== '/jury' ? (
                      <>
                        <button type="button" onClick={() => dismiss(notice)} className="btn flex-1 text-sm">{t('notice.dismiss')}</button>
                        <button type="button" onClick={() => play(notice)} data-testid="notice-play" className="btn btn-primary flex-1 text-sm">{t('notice.play')}</button>
                      </>
                    ) : (
                      <button type="button" onClick={() => dismiss(notice)} className="btn btn-primary flex-1 text-sm">{t('notice.dismiss')}</button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>
      {snapshot.degradedOverlay && (
        <div data-testid="degraded-overlay" className="pointer-events-none fixed inset-x-0 top-0 z-40 bg-signal p-2 text-center text-sm font-semibold text-[#1c1100]">
          {t('overlay.degraded')}
        </div>
      )}
    </>
  )
}
