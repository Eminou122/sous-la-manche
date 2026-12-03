import { describe, expect, it, vi } from 'vitest'
import { injectManifest } from '../../scripts/generate-precache-manifest'
import { SW_TEMPLATE, dispatch, loadServiceWorker } from './sw-sandbox'

const res = (body: string, status: number, type: string) => new Response(status === 204 ? null : body, { status, headers: { 'content-type': type } })

describe('isValidPrecacheResponse (MIME and status validation)', () => {
  const { fn } = loadServiceWorker(SW_TEMPLATE)

  it.each([
    ['/assets/app.js', res('x', 200, 'text/javascript; charset=utf-8'), true],
    ['/assets/app.js', res('x', 200, 'application/javascript'), true],
    ['/assets/app.css', res('x', 200, 'text/css'), true],
    ['/index.html', res('x', 200, 'text/html; charset=utf-8'), true],
    ['/images/a.svg', res('x', 200, 'image/svg+xml'), true],
    // An SPA fallback answering a missing asset with HTML must be refused.
    ['/assets/missing.js', res('<html>', 200, 'text/html'), false],
    ['/images/missing.png', res('<html>', 200, 'text/html'), false],
    ['/assets/app.js', res('Not found', 404, 'text/plain'), false],
    ['/assets/app.js', res('x', 500, 'text/javascript'), false],
    ['/data/unknown.xyz', res('x', 200, 'application/octet-stream'), false],
  ])('%s → %s', (url, response, expected) => {
    expect(fn.isValidPrecacheResponse(url, response)).toBe(expected)
  })
})

function fakeCaches(initialKeys: string[]) {
  const stores = new Map<string, Map<string, Response>>(initialKeys.map((k) => [k, new Map()]))
  return {
    stores,
    open: async (name: string) => {
      if (!stores.has(name)) stores.set(name, new Map())
      const store = stores.get(name)!
      return { put: async (url: string, r: Response) => void store.set(url, r) }
    },
    keys: async () => [...stores.keys()],
    delete: vi.fn(async (name: string) => stores.delete(name)),
  }
}

describe('install', () => {
  const source = injectManifest(SW_TEMPLATE, { version: 'v2', urls: ['/index.html', '/assets/app.js'] })

  it('precaches every listed resource in the versioned cache', async () => {
    const caches = fakeCaches([])
    const fetch = async (url: string) => (url.endsWith('.js') ? res('js', 200, 'text/javascript') : res('<html>', 200, 'text/html'))
    const { handlers } = loadServiceWorker(source, { caches, fetch })
    await dispatch(handlers.install)
    expect([...caches.stores.get('slm-precache-v2')!.keys()].sort()).toEqual(['/assets/app.js', '/index.html'])
  })

  it('fails and discards the cache when an asset comes back as HTML', async () => {
    const caches = fakeCaches([])
    const fetch = async () => res('<html>', 200, 'text/html')
    const { handlers } = loadServiceWorker(source, { caches, fetch })
    await expect(dispatch(handlers.install)).rejects.toThrow(/Precache refused \/assets\/app\.js/)
    expect(caches.stores.has('slm-precache-v2')).toBe(false)
  })
})

describe('activate (cache versioning)', () => {
  it('deletes older slm caches only and keeps the current one and foreign caches', async () => {
    const source = injectManifest(SW_TEMPLATE, { version: 'v2', urls: [] })
    const caches = fakeCaches(['slm-precache-v1', 'slm-precache-v2', 'someone-else'])
    const { handlers } = loadServiceWorker(source, { caches })
    await dispatch(handlers.activate)
    expect(await caches.keys()).toEqual(['slm-precache-v2', 'someone-else'])
  })
})

describe('message', () => {
  it('reports version, cache name and precache list', () => {
    const source = injectManifest(SW_TEMPLATE, { version: 'v3', urls: ['/index.html'] })
    const { handlers } = loadServiceWorker(source)
    const postMessage = vi.fn()
    handlers.message({ data: { type: 'GET_PRECACHE_INFO' }, ports: [{ postMessage }] })
    expect(postMessage).toHaveBeenCalledWith({ version: 'v3', cacheName: 'slm-precache-v3', urls: ['/index.html'] })
  })
})

describe('fetch routing', () => {
  const { handlers } = loadServiceWorker(SW_TEMPLATE, { caches: { match: async () => undefined }, fetch: async () => new Response('') })
  const fetchEvent = (path: string, mode = 'no-cors') => {
    const respondWith = vi.fn()
    handlers.fetch({ request: { method: 'GET', url: `https://slm.test${path}`, mode }, respondWith })
    return respondWith
  }

  it('never answers the probe or sw.js (network only)', () => {
    expect(fetchEvent('/probe.txt?t=1')).not.toHaveBeenCalled()
    expect(fetchEvent('/sw.js')).not.toHaveBeenCalled()
  })

  it('answers app navigations and static assets', () => {
    expect(fetchEvent('/crossing/museum/x', 'navigate')).toHaveBeenCalled()
    expect(fetchEvent('/assets/app.js')).toHaveBeenCalled()
  })
})
