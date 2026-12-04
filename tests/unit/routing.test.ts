import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { sourceToRegExp } from '../../scripts/serve'
import { SW_TEMPLATE, loadServiceWorker } from './sw-sandbox'

const vercel = JSON.parse(readFileSync(join(import.meta.dirname, '../../vercel.json'), 'utf8'))
const spaRewrite = sourceToRegExp(vercel.rewrites[0].source)
const { fn } = loadServiceWorker(SW_TEMPLATE)

const APP_ROUTES = ['/', '/prepare', '/crossing', '/crossing/museum', '/crossing/museum/ocean-2046', '/crossing/hunt', '/arrival', '/jury', '/unknown-page']
const NOT_APP_ROUTES = ['/assets/index-abc.js', '/assets/missing.js', '/images/missing.png', '/icons/icon.svg', '/sw.js', '/probe.txt', '/favicon.ico', '/assets/x', '/images/x']

describe('SPA fallback rules (vercel.json and the service worker agree)', () => {
  it.each(APP_ROUTES)('%s is an app route', (path) => {
    expect(spaRewrite.test(path)).toBe(true)
    expect(fn.isAppRoute(path)).toBe(true)
  })

  it.each(NOT_APP_ROUTES)('%s is never rewritten to index.html', (path) => {
    expect(spaRewrite.test(path)).toBe(false)
    expect(fn.isAppRoute(path)).toBe(false)
  })

  it('sends Cache-Control: no-cache for sw.js and the probe', () => {
    const header = (path: string) =>
      vercel.headers.find((h: { source: string }) => h.source === path)?.headers.find((x: { key: string }) => x.key === 'Cache-Control')?.value
    expect(header('/sw.js')).toContain('no-cache')
    expect(header('/probe.txt')).toContain('no-cache')
  })
})
