import { KEYS, readJson, writeJson, type KeyValueStore } from '../storage/storage'
import { CROSSING_DURATION_MS, computeElapsed, createSession, isActive, isClockBehind, isPassengerSession, type PassengerSession } from './session'
import { EVENTS, runScheduler, triggerEvent, type EventId, type EventRecord, type EventSource } from '../events/events'
import { resolveScenario, type ScenarioState } from '../connectivity/scenario'
import type { ConnectivityScenario } from '../connectivity/connectivity'
import { isLanguagePreference, preferenceStamp, resolveLanguage, type Lang } from '../localization/language'
import { answerQuiz, bindProgress, isMuseumProgress, restartHunt, setTeam, solveClue, visit, type MuseumProgress } from '../museum/progress'
import type { Answer } from '../../content/hunt'
import { DEFAULT_JURY, isJuryState, juryElapsed, pauseClock, resumeClock, setMultiplier, type JuryClock, type JuryState, type Multiplier } from '../jury/juryClock'

export type Snapshot = ScenarioState & {
  session: PassengerSession | null
  active: boolean
  completed: boolean
  elapsedMs: number
  remainingMs: number
  clockWarning: boolean
  language: Lang
  override: ConnectivityScenario | null
  jury: { virtualElapsedMs: number; multiplier: Multiplier; running: boolean }
  progress: MuseumProgress
  /** The family break has opened the treasure hunt for this crossing. */
  huntOpen: boolean
}

/** An event this page has just observed. `silent` (catch-up) events update state but must not replay effects. */
export type ObservedEvent = { id: EventId; record: EventRecord; silent: boolean; previousLanguage: Lang; language: Lang }

/**
 * The crossing engine. Storage is the source of truth: every action is load → modify → save, so a jury tab and a
 * passenger tab never overwrite each other's changes with stale copies.
 */
export function createEngine(store: KeyValueStore, now: () => number = Date.now, newId: () => string = randomId) {
  const listeners = new Set<() => void>()
  const eventListeners = new Set<(event: ObservedEvent) => void>()
  const known = new Set<string>()
  let snapshot: Snapshot
  let juryRunningSince: number | null = null

  const loadSession = () => readJson(store, KEYS.passenger, isPassengerSession)
  const saveSession = (session: PassengerSession) => writeJson(store, KEYS.passenger, session)
  const loadJury = (): JuryState => readJson(store, KEYS.jury, isJuryState) ?? DEFAULT_JURY
  const saveJury = (jury: JuryState) => writeJson(store, KEYS.jury, jury)
  const loadPreference = () => readJson(store, KEYS.language, isLanguagePreference)
  const loadProgress = () => bindProgress(readJson(store, KEYS.museum, isMuseumProgress), loadSession()?.id ?? null)
  function updateProgress(update: (progress: MuseumProgress) => MuseumProgress) {
    writeJson(store, KEYS.museum, update(loadProgress()))
    refresh()
  }

  const juryClock = (jury: JuryState): JuryClock => ({ virtualElapsedMs: jury.virtualElapsedMs, multiplier: jury.multiplier, runningSince: juryRunningSince })

  function compute(t: number): Snapshot {
    const session = loadSession()
    const jury = loadJury()
    const elapsedMs = session ? computeElapsed(session, t) : 0
    return {
      ...resolveScenario(session?.events ?? {}, jury.override, t),
      session,
      active: isActive(session),
      completed: session?.completedAt != null,
      elapsedMs,
      remainingMs: CROSSING_DURATION_MS - elapsedMs,
      clockWarning: isActive(session) && isClockBehind(session, t),
      language: resolveLanguage(session?.events, loadPreference()),
      override: jury.override,
      jury: { virtualElapsedMs: juryElapsed(juryClock(jury), t), multiplier: jury.multiplier, running: juryRunningSince !== null },
      progress: loadProgress(),
      huntOpen: session?.events['family-break'] !== undefined,
    }
  }

  function refresh() {
    const previous = snapshot as Snapshot | undefined
    snapshot = compute(now())
    const observed: ObservedEvent[] = []
    const session = snapshot.session
    for (const [id, record] of Object.entries(session?.events ?? {}) as [EventId, EventRecord][]) {
      const key = `${session!.id}:${id}`
      if (known.has(key)) continue
      known.add(key)
      // Events already stored when the page loaded are history: never replayed.
      if (previous) observed.push({ id, record, silent: record.source === 'catch-up' || record.superseded === true, previousLanguage: previous.language, language: snapshot.language })
    }
    listeners.forEach((listener) => listener())
    observed.forEach((event) => eventListeners.forEach((listener) => listener(event)))
  }

  function updateActiveSession(update: (session: PassengerSession, t: number) => PassengerSession) {
    const session = loadSession()
    if (isActive(session)) saveSession(update(session, now()))
    refresh()
  }

  /** Binds the jury clock to the current crossing; a new crossing restarts virtual time at zero. */
  function boundJury(): JuryState {
    const jury = loadJury()
    const session = loadSession()
    return session && jury.sessionId !== session.id ? { ...jury, sessionId: session.id, virtualElapsedMs: 0 } : jury
  }

  /** Persists accrued virtual time, then fires the events it has reached. Writes passenger state only through events. */
  function juryTick() {
    const t = now()
    const jury = boundJury()
    const virtualElapsedMs = juryElapsed(juryClock(jury), t)
    if (juryRunningSince !== null) juryRunningSince = t
    saveJury({ ...jury, virtualElapsedMs })
    const session = loadSession()
    if (isActive(session) && session.id === jury.sessionId) {
      let next = session
      for (const { id, atMs } of EVENTS) if (atMs <= virtualElapsedMs) next = triggerEvent(next, id, 'jury-clock', t)
      if (next !== session) saveSession(next)
    }
    refresh()
  }

  refresh()

  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
    onEvent(listener: (event: ObservedEvent) => void) {
      eventListeners.add(listener)
      return () => void eventListeners.delete(listener)
    },
    /** Re-reads storage (e.g. after a change from another tab). */
    refresh,
    /** Passenger clock: observe time and fire due events. */
    tick: () => updateActiveSession(runScheduler),
    startCrossing() {
      if (!isActive(loadSession())) saveSession(runScheduler(createSession(now(), newId()), now()))
      refresh()
    },
    triggerEvent: (id: EventId, source: EventSource = 'manual') => updateActiveSession((session, t) => triggerEvent(session, id, source, t)),
    terminate: () => updateActiveSession((session, t) => triggerEvent(session, 'arrival', 'manual', t)),
    setLanguage(lang: Lang) {
      writeJson(store, KEYS.language, { lang, at: preferenceStamp(loadSession()?.events, loadPreference(), now()) })
      refresh()
    },
    setOverride(override: ConnectivityScenario | null) {
      saveJury({ ...loadJury(), override })
      refresh()
    },
    visitExhibit: (id: string) => updateProgress((p) => visit(p, id)),
    answerQuiz: (id: string, choice: number) => updateProgress((p) => answerQuiz(p, id, choice)),
    /** Hunt answers count only during an active crossing once the family break has opened it. */
    solveClue(index: number, answer: Answer, hinted = false): boolean {
      const session = loadSession()
      if (!isActive(session) || !session.events['family-break']) return false
      let correct = false
      updateProgress((p) => {
        const result = solveClue(p, index, answer, hinted)
        correct = result.correct
        return result.progress
      })
      return correct
    },
    setTeam: (names: string[]) => updateProgress((p) => setTeam(p, names)),
    restartHunt: () => updateProgress(restartHunt),
    jury: {
      tick: juryTick,
      resume() {
        juryRunningSince = resumeClock(juryClock(loadJury()), now()).runningSince
        juryTick()
      },
      pause() {
        juryTick()
        juryRunningSince = pauseClock(juryClock(loadJury()), now()).runningSince
        refresh()
      },
      setMultiplier(multiplier: Multiplier) {
        const t = now()
        const jury = boundJury()
        const clock = setMultiplier(juryClock(jury), t, multiplier)
        juryRunningSince = clock.runningSince
        saveJury({ ...jury, virtualElapsedMs: clock.virtualElapsedMs, multiplier })
        juryTick()
      },
      reset() {
        if (juryRunningSince !== null) juryRunningSince = now()
        saveJury({ ...boundJury(), virtualElapsedMs: 0 })
        refresh()
      },
    },
  }
}

export type Engine = ReturnType<typeof createEngine>

function randomId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}
