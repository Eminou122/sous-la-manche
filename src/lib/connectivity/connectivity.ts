/**
 * Three independent notions (spec v1.1 §8):
 * - ActualConnectivity: what the device can really reach (measured here).
 * - ConnectivityScenario: the connectivity being *simulated* for the crossing story (driven by events, Milestone 1).
 * - OfflineReadiness: whether local resources are verified (see lib/offline/readiness.ts).
 */
export type ActualConnectivity = 'online' | 'degraded' | 'offline' | 'unknown'
export type ConnectivityScenario = 'connected' | 'degraded' | 'offline'

export type ProbeResult =
  | { kind: 'ok'; ms: number }
  | { kind: 'http-error' }
  | { kind: 'timeout' }
  | { kind: 'network-error' }

/** Same-origin file that the service worker never intercepts and the host serves with no-store. */
export const PROBE_PATH = '/probe.txt'
export const PROBE_TIMEOUT_MS = 4000
export const SLOW_PROBE_MS = 1500

export function classifyConnectivity(browserOnLine: boolean, probe: ProbeResult | null): ActualConnectivity {
  // navigator.onLine === false is reliable; true only means "an interface exists".
  if (!browserOnLine) return 'offline'
  if (!probe) return 'unknown'
  switch (probe.kind) {
    case 'network-error':
      return 'offline'
    case 'timeout':
    case 'http-error':
      return 'degraded'
    case 'ok':
      return probe.ms > SLOW_PROBE_MS ? 'degraded' : 'online'
  }
}

export async function runProbe(
  fetchFn: typeof fetch = fetch,
  now: () => number = () => performance.now(),
  timeoutMs = PROBE_TIMEOUT_MS,
): Promise<ProbeResult> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  const start = now()
  try {
    // Unique query + no-store: neither the HTTP cache nor the service worker can answer this.
    const response = await fetchFn(`${PROBE_PATH}?t=${Date.now()}`, { cache: 'no-store', signal: controller.signal })
    return response.ok ? { kind: 'ok', ms: now() - start } : { kind: 'http-error' }
  } catch {
    return controller.signal.aborted ? { kind: 'timeout' } : { kind: 'network-error' }
  } finally {
    clearTimeout(timer)
  }
}
