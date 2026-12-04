import type { EventLog } from '../events/events'
import type { ConnectivityScenario } from './connectivity'

/** How long the remous "degraded connection" overlay lasts after the event fires live. */
export const REMOUS_OVERLAY_MS = 8_000

export type ScenarioState = {
  /** From the latest of tunnel / french-return; never affected by the jury override. */
  base: 'connected' | 'offline'
  /** What the crossing simulates: the jury override if set, otherwise the base. */
  scenario: ConnectivityScenario
  /** Temporary remous overlay, layered on top of the scenario rather than replacing it. */
  degradedOverlay: boolean
  /** Tunnel atmosphere follows the story (base), not the override. */
  tunnel: boolean
}

export function resolveScenario(events: EventLog, override: ConnectivityScenario | null, now: number): ScenarioState {
  const tunnelAt = events.tunnel && !events.tunnel.superseded ? events.tunnel.at : -Infinity
  const frenchAt = events['french-return']?.at ?? -Infinity
  const base = tunnelAt > frenchAt ? 'offline' : 'connected'
  const remous = events.remous
  const degradedOverlay = remous !== undefined && remous.source !== 'catch-up' && now - remous.at < REMOUS_OVERLAY_MS
  return { base, scenario: override ?? base, degradedOverlay, tunnel: base === 'offline' }
}
