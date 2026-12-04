import { describe, expect, it } from 'vitest'
import { classifyConnectivity, runProbe, type ProbeResult } from '../../src/lib/connectivity/connectivity'

describe('classifyConnectivity', () => {
  it.each<[boolean, ProbeResult | null, string]>([
    [false, { kind: 'ok', ms: 10 }, 'offline'], // navigator.onLine=false wins
    [true, null, 'unknown'],
    [true, { kind: 'ok', ms: 100 }, 'online'],
    [true, { kind: 'ok', ms: 3000 }, 'degraded'],
    [true, { kind: 'timeout' }, 'degraded'],
    [true, { kind: 'http-error' }, 'degraded'],
    [true, { kind: 'network-error' }, 'offline'], // onLine=true is only a hint
  ])('onLine=%s probe=%j → %s', (onLine, probe, expected) => {
    expect(classifyConnectivity(onLine, probe)).toBe(expected)
  })
})

describe('runProbe', () => {
  it('requests the probe with no-store and a unique query', async () => {
    let seen: { url: string; init?: RequestInit } | undefined
    const fetchFn = (async (url: string, init?: RequestInit) => {
      seen = { url, init }
      return new Response('ok')
    }) as typeof fetch
    expect((await runProbe(fetchFn)).kind).toBe('ok')
    expect(seen?.url).toMatch(/^\/probe\.txt\?t=\d+$/)
    expect(seen?.init?.cache).toBe('no-store')
  })

  it('reports http errors, network errors and timeouts', async () => {
    expect(await runProbe((async () => new Response('', { status: 503 })) as typeof fetch)).toEqual({ kind: 'http-error' })
    expect(await runProbe((async () => { throw new TypeError('Failed to fetch') }) as typeof fetch)).toEqual({ kind: 'network-error' })
    const hanging = ((_: string, init: RequestInit) =>
      new Promise((_, reject) => init.signal!.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError'))))) as typeof fetch
    expect(await runProbe(hanging, undefined, 20)).toEqual({ kind: 'timeout' })
  })
})
