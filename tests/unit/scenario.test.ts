import { describe, expect, it } from 'vitest'
import { resolveScenario, REMOUS_OVERLAY_MS } from '../../src/lib/connectivity/scenario'
import { classifyConnectivity } from '../../src/lib/connectivity/connectivity'
import { createSession } from '../../src/lib/crossing/session'
import { triggerEvent, type EventId } from '../../src/lib/events/events'

const T0 = 1_000_000

function fire(order: EventId[]) {
  let s = createSession(T0, 'x')
  order.forEach((id, i) => (s = triggerEvent(s, id, 'manual', T0 + i * 1000)))
  return s.events
}

describe('connectivity scenario', () => {
  it('starts connected', () => {
    expect(resolveScenario({}, null, T0)).toMatchObject({ base: 'connected', scenario: 'connected', tunnel: false, degradedOverlay: false })
  })

  it.each<[EventId[], string]>([
    [['tunnel'], 'offline'],
    [['tunnel', 'french-return'], 'connected'],
    [['french-return', 'tunnel'], 'offline'], // jury triggered out of story order: the latest wins
    [['french-return'], 'connected'],
    [['tunnel', 'remous'], 'offline'], // remous does not replace the base
    [['remous', 'french-return', 'tunnel'], 'offline'],
  ])('%j → %s', (order, expected) => {
    const state = resolveScenario(fire(order), null, T0 + 10_000)
    expect(state.base).toBe(expected)
    expect(state.tunnel).toBe(expected === 'offline')
  })

  it('uses event order, not wall time, when the clock steps back between events', () => {
    let s = createSession(T0, 'x')
    s = triggerEvent(s, 'tunnel', 'manual', T0 + 60_000)
    s = triggerEvent(s, 'french-return', 'manual', T0) // clock went back
    expect(resolveScenario(s.events, null, T0).base).toBe('connected')
  })

  it('jury override wins for the simulated scenario but not for the atmosphere', () => {
    const state = resolveScenario(fire(['tunnel']), 'connected', T0)
    expect(state).toMatchObject({ scenario: 'connected', base: 'offline', tunnel: true })
  })

  it('remous is a temporary overlay, never shown for catch-up', () => {
    const events = fire(['remous'])
    const at = events.remous!.at
    expect(resolveScenario(events, null, at + 1).degradedOverlay).toBe(true)
    expect(resolveScenario(events, null, at + REMOUS_OVERLAY_MS).degradedOverlay).toBe(false)
    expect(resolveScenario({ remous: { at, source: 'catch-up' } }, null, at + 1).degradedOverlay).toBe(false)
  })

  it('the simulated scenario never feeds the real connectivity detector', () => {
    // classifyConnectivity only takes real inputs; a tunnel scenario cannot make it report offline.
    expect(classifyConnectivity(true, { kind: 'ok', ms: 50 })).toBe('online')
  })
})
