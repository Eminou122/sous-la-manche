import { describe, expect, it } from 'vitest'
import { createEngine } from '../../src/lib/crossing/engine'
import { accrue, juryElapsed, pauseClock, resumeClock, setMultiplier, type JuryClock } from '../../src/lib/jury/juryClock'
import { CROSSING_DURATION_MS } from '../../src/lib/crossing/session'
import { KEYS, memoryStore } from '../../src/lib/storage/storage'

const SEC = 1000
const MIN = 60 * SEC
const T0 = 1_800_000_000_000

describe('jury clock (pure)', () => {
  const start: JuryClock = { virtualElapsedMs: 0, multiplier: 1, runningSince: null }

  it('advances at ×1, ×10, ×60', () => {
    for (const m of [1, 10, 60] as const) expect(juryElapsed(resumeClock({ ...start, multiplier: m }, 0), 10 * SEC)).toBe(10 * SEC * m)
  })

  it('accrues at the old rate before a multiplier change', () => {
    let c = resumeClock(start, 0)
    c = setMultiplier(c, 10 * SEC, 60) // 10 s at ×1
    expect(juryElapsed(c, 20 * SEC)).toBe(10 * SEC + 10 * SEC * 60)
  })

  it('stops while paused and resumes from saved time; caps at 35 minutes', () => {
    let c = pauseClock(resumeClock(start, 0), 5 * SEC)
    expect(juryElapsed(c, 999 * SEC)).toBe(5 * SEC)
    c = resumeClock(c, 1000 * SEC)
    expect(juryElapsed(c, 1001 * SEC)).toBe(6 * SEC)
    expect(juryElapsed(accrue({ ...c, multiplier: 60 }, 5000 * SEC), 5000 * SEC)).toBe(CROSSING_DURATION_MS)
  })
})

describe('jury clock through the engine', () => {
  function setup() {
    const store = memoryStore()
    const clock = { now: T0 }
    const engine = createEngine(store, () => clock.now, () => 'session-A')
    return { store, clock, engine, make: () => createEngine(store, () => clock.now, () => 'session-B') }
  }

  it('fires the crossing events it reaches, only while running', () => {
    const app = setup()
    app.engine.startCrossing()
    app.engine.jury.setMultiplier(60)
    app.engine.jury.resume()
    app.clock.now += 8 * SEC // 8 virtual minutes
    app.engine.jury.tick()
    expect(app.engine.getSnapshot().jury.virtualElapsedMs).toBe(8 * MIN)
    expect(app.engine.getSnapshot().session!.events.tunnel).toMatchObject({ source: 'jury-clock' })
    app.engine.jury.pause()
    app.clock.now += 60 * SEC
    app.engine.jury.tick()
    expect(app.engine.getSnapshot().jury).toMatchObject({ virtualElapsedMs: 8 * MIN, running: false })
    expect(app.engine.getSnapshot().session!.events.remous).toBeUndefined()
  })

  it('resumes saved virtual time after leaving and reopening /jury (new page)', () => {
    const app = setup()
    app.engine.startCrossing()
    app.engine.jury.setMultiplier(10)
    app.engine.jury.resume()
    app.clock.now += 30 * SEC
    app.engine.jury.pause()
    const reopened = app.make()
    expect(reopened.getSnapshot().jury).toMatchObject({ virtualElapsedMs: 5 * MIN, multiplier: 10, running: false })
    reopened.jury.resume()
    app.clock.now += 6 * SEC
    reopened.jury.tick()
    expect(reopened.getSnapshot().jury.virtualElapsedMs).toBe(6 * MIN)
  })

  it('never writes passenger data except by recording events; passenger writes never touch jury data', () => {
    const app = setup()
    app.engine.startCrossing()
    app.engine.triggerEvent('tunnel')
    const passenger = app.store.getItem(KEYS.passenger)
    app.engine.jury.resume()
    app.clock.now += 1 * SEC
    app.engine.jury.setMultiplier(10)
    app.engine.setOverride('degraded')
    app.engine.jury.pause()
    app.engine.jury.reset()
    expect(app.store.getItem(KEYS.passenger)).toBe(passenger)

    const jury = app.store.getItem(KEYS.jury)
    app.clock.now += 1 * SEC
    app.engine.tick()
    app.engine.setLanguage('en')
    expect(app.store.getItem(KEYS.jury)).toBe(jury)
  })

  it('restarts virtual time at zero for a new crossing', () => {
    const app = setup()
    app.engine.startCrossing()
    app.engine.jury.setMultiplier(60)
    app.engine.jury.resume()
    app.clock.now += 40 * SEC // reaches 35:00 → arrival
    app.engine.jury.tick()
    expect(app.engine.getSnapshot().completed).toBe(true)
    const next = app.make()
    next.startCrossing()
    next.jury.tick()
    expect(next.getSnapshot()).toMatchObject({ active: true, jury: { virtualElapsedMs: 0 } })
  })
})
