import { SW_PATH, askPrecacheInfo, waitForController, type PrecacheInfo } from './serviceWorker'

export type OfflineReadiness = 'not-prepared' | 'preparing' | 'ready' | 'error'

export type ReadinessFailure =
  | { code: 'unsupported' }
  | { code: 'not-controlled' }
  | { code: 'no-response'; detail: string }
  | { code: 'cache-missing'; cacheName: string }
  | { code: 'resources-missing'; missing: string[] }
  | { code: 'image-unreadable'; url: string }

export type ReadinessReport = { ok: true; version: string; resourceCount: number } | { ok: false; failure: ReadinessFailure }

export const REPRESENTATIVE_IMAGE = '/images/readiness.svg'

/** The three runtime checks of spec v1.1 §14 / Milestone 0 Task F. Content checks live in unit tests. */
export async function verifyOfflineReadiness(): Promise<ReadinessReport> {
  if (!('serviceWorker' in navigator) || !('caches' in window)) return fail({ code: 'unsupported' })

  // 1. The page is controlled by our service worker.
  const controller = await waitForController()
  if (!controller || new URL(controller.scriptURL).pathname !== SW_PATH) return fail({ code: 'not-controlled' })

  let info: PrecacheInfo
  try {
    info = await askPrecacheInfo(controller)
  } catch (error) {
    return fail({ code: 'no-response', detail: String(error) })
  }

  // 2. Every precached resource is in Cache Storage (has() avoids creating an empty cache).
  if (!(await caches.has(info.cacheName))) return fail({ code: 'cache-missing', cacheName: info.cacheName })
  const cache = await caches.open(info.cacheName)
  const missing: string[] = []
  for (const url of info.urls) if (!(await cache.match(url))) missing.push(url)
  if (missing.length) return fail({ code: 'resources-missing', missing })

  // 3. A representative image reads back as a real image.
  const image = await cache.match(REPRESENTATIVE_IMAGE)
  const blob = await image?.blob()
  if (!blob || blob.size === 0 || !blob.type.startsWith('image/')) return fail({ code: 'image-unreadable', url: REPRESENTATIVE_IMAGE })

  return { ok: true, version: info.version, resourceCount: info.urls.length }
}

const fail = (failure: ReadinessFailure): ReadinessReport => ({ ok: false, failure })

export function describeFailure(failure: ReadinessFailure): string {
  switch (failure.code) {
    case 'unsupported':
      return 'Ce navigateur ne prend pas en charge le mode hors ligne (service worker ou Cache Storage absent).'
    case 'not-controlled':
      return "La page n'est pas encore contrôlée par le service worker. Rechargez la page puis réessayez."
    case 'no-response':
      return `Le service worker ne répond pas (${failure.detail}).`
    case 'cache-missing':
      return `Le cache ${failure.cacheName} est introuvable.`
    case 'resources-missing':
      return `Ressources manquantes : ${failure.missing.join(', ')}`
    case 'image-unreadable':
      return `Image de contrôle illisible : ${failure.url}`
  }
}
