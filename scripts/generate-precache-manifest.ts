/**
 * Post-build step (spec v1.1 §13.2): scan dist/, then write the precache list and a content-derived
 * version directly into dist/sw.js. No separate manifest file is fetched at runtime.
 */
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export const SW_FILE = '/sw.js'
/** Never precached: the service worker itself and the network-only connectivity probe. */
export const EXCLUDED = new Set([SW_FILE, '/probe.txt'])
const VERSION_MARK = /'dev' \/\* __SLM_VERSION__ \*\//
const PRECACHE_MARK = /\[\] \/\* __SLM_PRECACHE__ \*\//

export function listFiles(dir: string, prefix = ''): string[] {
  return readdirSync(join(dir, prefix), { withFileTypes: true }).flatMap((entry) => {
    const rel = `${prefix}/${entry.name}`
    return entry.isDirectory() ? listFiles(dir, rel) : [rel]
  })
}

export function buildManifest(distDir: string): { version: string; urls: string[] } {
  const urls = listFiles(distDir)
    .filter((url) => !EXCLUDED.has(url))
    .sort()
  const hash = createHash('sha256')
  // The template is hashed too, so a service-worker logic change also gets a new cache name.
  hash.update(readFileSync(join(distDir, SW_FILE)))
  for (const url of urls) hash.update(url).update(readFileSync(join(distDir, url)))
  return { version: hash.digest('hex').slice(0, 16), urls }
}

export function injectManifest(template: string, manifest: { version: string; urls: string[] }): string {
  if (!VERSION_MARK.test(template) || !PRECACHE_MARK.test(template)) {
    throw new Error('sw.js template markers not found (already injected, or template changed)')
  }
  return template
    .replace(VERSION_MARK, JSON.stringify(manifest.version))
    .replace(PRECACHE_MARK, JSON.stringify(manifest.urls, null, 2))
}

export function generate(distDir: string) {
  const swPath = join(distDir, SW_FILE)
  const manifest = buildManifest(distDir)
  writeFileSync(swPath, injectManifest(readFileSync(swPath, 'utf8'), manifest))
  return manifest
}

if (import.meta.filename === process.argv[1]) {
  const manifest = generate(join(import.meta.dirname, '..', 'dist'))
  console.log(`sw.js: version ${manifest.version}, ${manifest.urls.length} resources precached`)
}
