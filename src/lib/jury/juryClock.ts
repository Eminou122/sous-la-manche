import { CROSSING_DURATION_MS } from '../crossing/session'
import type { ConnectivityScenario } from '../connectivity/connectivity'
import { isFiniteNumber, isRecord } from '../storage/storage'

export const MULTIPLIERS = [1, 10, 60] as const
export type Multiplier = (typeof MULTIPLIERS)[number]

/** Persisted jury state (its own storage key). `sessionId` binds the virtual clock to one passenger crossing. */
export type JuryState = {
  sessionId: string | null
  virtualElapsedMs: number
  multiplier: Multiplier
  override: ConnectivityScenario | null
}
export const DEFAULT_JURY: JuryState = { sessionId: null, virtualElapsedMs: 0, multiplier: 1, override: null }

/** Accumulated virtual time plus the running segment (null = paused). `runningSince` is page memory, never persisted. */
export type JuryClock = { virtualElapsedMs: number; multiplier: Multiplier; runningSince: number | null }

export function juryElapsed(clock: JuryClock, now: number): number {
  const running = clock.runningSince === null ? 0 : Math.max(0, now - clock.runningSince) * clock.multiplier
  return Math.min(CROSSING_DURATION_MS, clock.virtualElapsedMs + running)
}

/** Folds the running segment into the accumulated time at the current rate. */
export const accrue = (clock: JuryClock, now: number): JuryClock => ({
  ...clock,
  virtualElapsedMs: juryElapsed(clock, now),
  runningSince: clock.runningSince === null ? null : now,
})
export const pauseClock = (clock: JuryClock, now: number): JuryClock => ({ ...accrue(clock, now), runningSince: null })
export const resumeClock = (clock: JuryClock, now: number): JuryClock => (clock.runningSince === null ? { ...clock, runningSince: now } : clock)
/** Time already run is accrued at the old rate before the new one applies. */
export const setMultiplier = (clock: JuryClock, now: number, multiplier: Multiplier): JuryClock => ({ ...accrue(clock, now), multiplier })

export function isJuryState(value: unknown): value is JuryState {
  return (
    isRecord(value) &&
    (value.sessionId === null || typeof value.sessionId === 'string') &&
    isFiniteNumber(value.virtualElapsedMs) &&
    MULTIPLIERS.includes(value.multiplier as Multiplier) &&
    (value.override === null || value.override === 'connected' || value.override === 'degraded' || value.override === 'offline')
  )
}
