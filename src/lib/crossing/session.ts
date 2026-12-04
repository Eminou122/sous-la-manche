import { isFiniteNumber, isRecord } from '../storage/storage'
import type { EventLog } from '../events/events'

export const CROSSING_DURATION_MS = 35 * 60_000

export type PassengerSession = {
  id: string
  startedAt: number
  /** Highest elapsed time ever observed: elapsed never goes backwards. */
  storedElapsedMs: number
  /** Highest wall-clock time ever observed: a smaller `now` means the clock moved back. */
  lastObservedAt: number
  completedAt: number | null
  events: EventLog
}

export function createSession(now: number, id: string): PassengerSession {
  return { id, startedAt: now, storedElapsedMs: 0, lastObservedAt: now, completedAt: null, events: {} }
}

/** elapsed = min(duration, max(storedElapsed, now - startedAt)); frozen once completed. */
export function computeElapsed(session: PassengerSession, now: number): number {
  if (session.completedAt !== null) return session.storedElapsedMs
  return Math.min(CROSSING_DURATION_MS, Math.max(session.storedElapsedMs, now - session.startedAt))
}

export const isClockBehind = (session: PassengerSession, now: number) => now < session.lastObservedAt

export function observe(session: PassengerSession, now: number): PassengerSession {
  return { ...session, storedElapsedMs: computeElapsed(session, now), lastObservedAt: Math.max(session.lastObservedAt, now) }
}

export const isActive = (session: PassengerSession | null): session is PassengerSession => session !== null && session.completedAt === null

export function isPassengerSession(value: unknown): value is PassengerSession {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    isFiniteNumber(value.startedAt) &&
    isFiniteNumber(value.storedElapsedMs) &&
    isFiniteNumber(value.lastObservedAt) &&
    (value.completedAt === null || isFiniteNumber(value.completedAt)) &&
    isRecord(value.events) &&
    Object.values(value.events).every((e) => isRecord(e) && isFiniteNumber(e.at) && typeof e.source === 'string' && (e.superseded === undefined || e.superseded === true))
  )
}

export function formatClock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}
