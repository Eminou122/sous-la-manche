import { CROSSING_DURATION_MS, computeElapsed, observe, type PassengerSession } from '../crossing/session'

export type EventId = 'british-control' | 'tunnel' | 'remous' | 'family-break' | 'french-return' | 'arrival'
/** auto: fired on time while watched. catch-up: found overdue (reload, sleeping tab) and applied silently. */
export type EventSource = 'auto' | 'catch-up' | 'manual' | 'jury-clock'
/** `superseded`: recorded for the timeline, but its state change was already overtaken (see SUPERSEDED_BY). */
export type EventRecord = { at: number; source: EventSource; superseded?: true }
export type EventLog = Partial<Record<EventId, EventRecord>>

const MIN = 60_000
/** Product-design timings relative to departure (not official Getlink timings). */
export const EVENTS: readonly { id: EventId; atMs: number }[] = [
  { id: 'british-control', atMs: 0 },
  { id: 'tunnel', atMs: 7 * MIN },
  { id: 'remous', atMs: 10 * MIN },
  { id: 'family-break', atMs: 17 * MIN },
  { id: 'french-return', atMs: 27 * MIN },
  { id: 'arrival', atMs: CROSSING_DURATION_MS },
]
export const EVENT_IDS = EVENTS.map((e) => e.id)

/** Where the hero train is drawn (0 to 1): the clock, or the latest event already reached when the jury jumps ahead. */
export function journeyProgress(events: EventLog, elapsedMs: number): number {
  const reached = Math.max(elapsedMs, ...EVENTS.filter(({ id }) => events[id]).map(({ atMs }) => atMs))
  return Math.min(1, reached / CROSSING_DURATION_MS)
}

/** An event found more than this late is treated as catch-up: state updated, no effects replayed. */
export const CATCH_UP_GRACE_MS = 5_000

/** Strictly increasing timestamps, so "latest event" comparisons hold even if the wall clock steps back. */
export function nextStamp(session: PassengerSession, now: number): number {
  const latest = Math.max(-Infinity, ...Object.values(session.events).map((e) => e.at))
  return Math.max(now, latest + 1)
}

/** Idempotent: an event already recorded, or any event after completion, is a no-op. */
/**
 * Persistent transitions and the later transition that reverses them. If the jury has already triggered the later one,
 * the timetable must not drag the story backwards: the earlier one, when it comes due on schedule, changes nothing.
 */
export const SUPERSEDED_BY: Partial<Record<EventId, EventId>> = { 'british-control': 'french-return', tunnel: 'french-return' }

export function recordEvent(session: PassengerSession, id: EventId, source: EventSource, at: number, now: number): PassengerSession {
  if (session.events[id] || session.completedAt !== null) return session
  const later = SUPERSEDED_BY[id]
  // A manual trigger is an explicit jury choice and always applies (latest manual transition wins).
  const superseded = source !== 'manual' && later !== undefined && session.events[later] !== undefined
  const record: EventRecord = superseded ? { at, source, superseded: true } : { at, source }
  const next = { ...session, events: { ...session.events, [id]: record } }
  return id === 'arrival' ? { ...next, storedElapsedMs: computeElapsed(session, now), completedAt: now } : next
}

export const triggerEvent = (session: PassengerSession, id: EventId, source: EventSource, now: number) =>
  recordEvent(session, id, source, nextStamp(session, now), now)

/** Observes the clock and records every due event once. */
export function runScheduler(session: PassengerSession, now: number): PassengerSession {
  if (session.completedAt !== null) return session
  let next = observe(session, now)
  const elapsed = computeElapsed(next, now)
  for (const { id, atMs } of EVENTS) {
    if (atMs > elapsed || next.events[id]) continue
    next =
      elapsed - atMs > CATCH_UP_GRACE_MS
        ? recordEvent(next, id, 'catch-up', next.startedAt + atMs, now) // the moment it really happened
        : triggerEvent(next, id, 'auto', now)
  }
  return next
}
