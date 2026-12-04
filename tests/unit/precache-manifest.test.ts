import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { buildManifest, generate, injectManifest } from '../../scripts/generate-precache-manifest'
import { SW_TEMPLATE } from './sw-sandbox'

function fakeDist(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'slm-dist-'))
  for (const [path, body] of Object.entries({ '/sw.js': SW_TEMPLATE, '/probe.txt': 'ok', ...files })) {
    mkdirSync(join(dir, path, '..'), { recursive: true })
    writeFileSync(join(dir, path), body)
  }
  return dir
}

const BASE = { '/index.html': '<html>', '/assets/app-1.js': 'js', '/images/a.svg': '<svg/>' }

describe('precache manifest generation', () => {
  it('lists built files, sorted, without sw.js and the probe', () => {
    expect(buildManifest(fakeDist(BASE)).urls).toEqual(['/assets/app-1.js', '/images/a.svg', '/index.html'])
  })

  it('changes version when any file content changes, and only then', () => {
    const a = buildManifest(fakeDist(BASE)).version
    expect(buildManifest(fakeDist(BASE)).version).toBe(a)
    expect(buildManifest(fakeDist({ ...BASE, '/index.html': '<html lang="fr">' })).version).not.toBe(a)
  })

  it('injects list and version into dist/sw.js so its bytes change with the manifest', () => {
    const dir1 = fakeDist(BASE)
    const dir2 = fakeDist({ ...BASE, '/assets/app-2.js': 'js2' })
    const m1 = generate(dir1)
    generate(dir2)
    const sw1 = readFileSync(join(dir1, 'sw.js'), 'utf8')
    const sw2 = readFileSync(join(dir2, 'sw.js'), 'utf8')
    expect(sw1).toContain(`const VERSION = "${m1.version}"`)
    expect(sw1).toContain('"/assets/app-1.js"')
    expect(sw1).not.toContain('__SLM_')
    expect(sw1).not.toBe(sw2)
  })

  it('refuses to inject twice (markers already replaced)', () => {
    const once = injectManifest(SW_TEMPLATE, { version: 'v1', urls: [] })
    expect(() => injectManifest(once, { version: 'v2', urls: [] })).toThrow(/markers not found/)
  })
})
