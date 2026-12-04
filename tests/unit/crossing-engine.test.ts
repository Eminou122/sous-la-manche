import { describe, expect, it } from 'vitest'
import { createEngine, type ObservedEvent } from '../../src/lib/crossing/engine'
import { CROSSING_DURATION_MS, computeElapsed, createSession, formatClock } from '../../src/lib/crossing/session'
import { CATCH_UP_GRACE_MS, EVENTS, runScheduler, triggerEvent } from '../../src/lib/events/events'
import { KEYS, memoryStore, type KeyValueStore } from '../../src/lib/storage/storage'

const MIN = 60_000
const T0 = 1_800_000_000_000

/** An engine on a fake clock; `reload()` simulates a page reload on the same storage. */
function setup(store: KeyValueStore = memoryStore()) {
  const clock = { now: T0 }
  const make = () => {
    const engine = createEngine(store, () => clock.now, () => 'session-1')
    const observed: ObservedEvent[] = []
    engine.onEvent((e) => observed.push(e))
    return { engine, observed }
  }
  let current = make()
  return {
    store,
    clock,
    get engine() { return current.engine },
    get observed() { return current.observed },
    advance(ms: number) { clock.now += ms; current.engine.tick() },
    reload() { current = make(); return current },
  }
}

describe('passenger session', () => {
  it('is created once, persisted and restored after reload', () => {
    const app = setup()
    expect(app.engine.getSnapshot().session).toBeNull()
    app.engine.startCrossing()
    const created = app.engine.getSnapshot().session!
    expect(created).toMatchObject({ id: 'session-1', startedAt: T0, completedAt: null })
    app.engine.startCrossing() // does not restart an active crossing
    expect(app.engine.getSnapshot().session!.startedAt).toBe(T0)

    app.clock.now += 3 * MIN
    app.reload()
    expect(app.engine.getSnapshot().session!.startedAt).toBe(T0)
    expect(app.engine.getSnapshot().elapsedMs).toBe(3 * MIN)
  })

  it('ignores corrupted storage instead of crashing', () => {
    const store = memoryStore()
    store.setItem(KEYS.passenger, '{not json')
    expect(setup(store).engine.getSnapshot().session).toBeNull()
    store.setItem(KEYS.passenger, JSON.stringify({ id: 1 }))
    expect(setup(store).engine.getSnapshot().session).toBeNull()
  })
})

describe('elapsed time', () => {
  it('follows min(duration, max(storedElapsed, now - startedAt))', () => {
    const s = { ...createSession(T0, 'x'), storedElapsedMs: 5 * MIN }
    expect(computeElapsed(s, T0 + 2 * MIN)).toBe(5 * MIN)
    expect(computeElapsed(s, T0 + 9 * MIN)).toBe(9 * MIN)
    expect(computeElapsed(s, T0 + 99 * MIN)).toBe(CROSSING_DURATION_MS)
    expect(formatClock(CROSSING_DURATION_MS)).toBe('35:00')
  })

  it('freezes and warns when the clock moves backwards, then resumes once it catches up', () => {
    const app = setup()
    app.engine.startCrossing()
    app.advance(10 * MIN)
    app.advance(-4 * MIN) // clock set back
    expect(app.engine.getSnapshot()).toMatchObject({ elapsedMs: 10 * MIN, clockWarning: true })
    app.reload()
    expect(app.engine.getSnapshot()).toMatchObject({ elapsedMs: 10 * MIN, clockWarning: true })
    app.advance(4 * MIN + 1000)
    expect(app.engine.getSnapshot()).toMatchObject({ elapsedMs: 10 * MIN + 1000, clockWarning: false })
  })

  it('treats a forward jump as elapsed time, without a warning', () => {
    const app = setup()
    app.engine.startCrossing()
    app.advance(20 * MIN)
    expect(app.engine.getSnapshot()).toMatchObject({ elapsedMs: 20 * MIN, clockWarning: false, active: true })
  })

  it('completes at 35 minutes and never exceeds the duration', () => {
    const app = setup()
    app.engine.startCrossing()
    app.advance(34 * MIN)
    expect(app.engine.getSnapshot().active).toBe(true)
    app.advance(MIN)
    expect(app.engine.getSnapshot()).toMatchObject({ active: false, completed: true, elapsedMs: CROSSING_DURATION_MS, remainingMs: 0 })
    expect(app.observed.map((e) => e.id)).toContain('arrival')
    app.advance(10 * MIN)
    expect(app.engine.getSnapshot().elapsedMs).toBe(CROSSING_DURATION_MS)
  })
})

describe('event scheduler', () => {
  it('fires each event at its time, once, live', () => {
    const app = setup()
    app.engine.startCrossing()
    for (let t = 0; t < 36 * 60; t++) app.advance(1000)
    expect(app.observed.map((e) => e.id)).toEqual(EVENTS.map((e) => e.id))
    expect(app.observed.every((e) => !e.silent)).toBe(true)
    const events = app.engine.getSnapshot().session!.events
    expect(events.tunnel).toMatchObject({ source: 'auto' })
    expect(events.tunnel!.at - T0).toBeGreaterThanOrEqual(7 * MIN)
  })

  it('never records the same event twice (scheduler, manual trigger, jury)', () => {
    let s = createSession(T0, 'x')
    s = runScheduler(s, T0 + 8 * MIN)
    const tunnel = s.events.tunnel
    s = runScheduler(s, T0 + 9 * MIN)
    s = triggerEvent(s, 'tunnel', 'manual', T0 + 9 * MIN)
    expect(s.events.tunnel).toBe(tunnel)
    const app = setup()
    app.engine.startCrossing()
    app.engine.triggerEvent('remous')
    app.engine.triggerEvent('remous')
    app.advance(10 * MIN)
    expect(app.observed.filter((e) => e.id === 'remous')).toHaveLength(1)
  })

  it('catches up overdue events silently after a reload', () => {
    const app = setup()
    app.engine.startCrossing()
    app.clock.now += 18 * MIN // page closed meanwhile
    const { engine, observed } = app.reload()
    expect(observed).toEqual([]) // nothing on load
    engine.tick()
    const events = engine.getSnapshot().session!.events
    for (const id of ['tunnel', 'remous', 'family-break'] as const) expect(events[id]).toMatchObject({ source: 'catch-up', at: T0 + EVENTS.find((e) => e.id === id)!.atMs })
    expect(observed.map((e) => [e.id, e.silent])).toEqual([['tunnel', true], ['remous', true], ['family-break', true]])
    expect(engine.getSnapshot()).toMatchObject({ tunnel: true, scenario: 'offline', degradedOverlay: false })
    expect(events['french-return']).toBeUndefined()
  })

  it('does not replay events already known when the page loads', () => {
    const app = setup()
    app.engine.startCrossing()
    app.advance(8 * MIN)
    const { engine, observed } = app.reload()
    engine.tick()
    expect(observed).toEqual([])
  })

  it('applies an event just inside the grace period live', () => {
    const app = setup()
    app.engine.startCrossing()
    app.clock.now += 7 * MIN + CATCH_UP_GRACE_MS - 1000
    app.engine.tick()
    expect(app.observed.at(-1)).toMatchObject({ id: 'tunnel', silent: false })
  })

  it('lets any event be triggered manually at any time; arrival completes the crossing', () => {
    const app = setup()
    app.engine.startCrossing()
    app.engine.triggerEvent('french-return')
    app.engine.triggerEvent('family-break')
    expect(app.engine.getSnapshot().session!.events['family-break']).toMatchObject({ source: 'manual' })
    app.advance(2 * MIN)
    app.engine.terminate()
    expect(app.engine.getSnapshot()).toMatchObject({ completed: true, elapsedMs: 2 * MIN })
    app.engine.triggerEvent('tunnel') // no effect after completion
    expect(app.engine.getSnapshot().session!.events.tunnel).toBeUndefined()
  })
})

describe('jury jumps ahead of the timetable', () => {
  it('a scheduled tunnel after an early French return does not drag the crossing back offline', () => {
    const app = setup()
    app.engine.startCrossing()
    app.advance(3 * MIN)
    app.engine.triggerEvent('french-return') // jury jumps to the end of the story
    app.observed.length = 0
    for (let s = 0; s < 5 * 60; s++) app.advance(1000) // 07:00 passes while watched
    const snap = app.engine.getSnapshot()
    expect(snap.session!.events.tunnel).toMatchObject({ source: 'auto', superseded: true })
    expect(snap).toMatchObject({ base: 'connected', scenario: 'connected', tunnel: false, language: 'fr' })
    expect(app.observed).toEqual([expect.objectContaining({ id: 'tunnel', silent: true })]) // no notice
  })

  it('the same holds for the jury clock and for catch-up after a reload', () => {
    const app = setup()
    app.engine.startCrossing()
    app.engine.triggerEvent('french-return')
    app.engine.jury.setMultiplier(60)
    app.engine.jury.resume()
    app.clock.now += 8_000 // 8 virtual minutes
    app.engine.jury.tick()
    expect(app.engine.getSnapshot().session!.events.tunnel).toMatchObject({ source: 'jury-clock', superseded: true })
    expect(app.engine.getSnapshot().base).toBe('connected')

    const other = setup()
    other.engine.startCrossing()
    other.engine.triggerEvent('french-return')
    other.clock.now += 12 * MIN
    other.reload().engine.tick()
    expect(other.engine.getSnapshot().session!.events.tunnel).toMatchObject({ source: 'catch-up', superseded: true })
    expect(other.engine.getSnapshot().tunnel).toBe(false)
  })

  it('a manual trigger always applies: the latest manual transition still wins', () => {
    const app = setup()
    app.engine.startCrossing()
    app.engine.triggerEvent('french-return')
    app.engine.triggerEvent('tunnel')
    expect(app.engine.getSnapshot().session!.events.tunnel!.superseded).toBeUndefined()
    expect(app.engine.getSnapshot()).toMatchObject({ base: 'offline', tunnel: true })
  })

  it('in normal order nothing is superseded', () => {
    const app = setup()
    app.engine.startCrossing()
    for (let t = 0; t < 36 * 60; t++) app.advance(1000)
    expect(Object.values(app.engine.getSnapshot().session!.events).some((e) => e.superseded)).toBe(false)
  })
})
