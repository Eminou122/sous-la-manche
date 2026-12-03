export const SW_PATH = '/sw.js'

export type PrecacheInfo = { version: string; cacheName: string; urls: string[] }

let registration: Promise<ServiceWorkerRegistration> | null | undefined

/** Registers once (production builds only) and returns the same promise to every caller. */
export function registerServiceWorker(): Promise<ServiceWorkerRegistration> | null {
  if (registration !== undefined) return registration
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return (registration = null)
  return (registration = navigator.serviceWorker.register(SW_PATH, { scope: '/' }))
}

/** Calls `onWaiting` when a newer service worker is installed and waiting (a new deployment). */
export function watchForUpdate(registration: ServiceWorkerRegistration, onWaiting: () => void) {
  if (registration.waiting && navigator.serviceWorker.controller) onWaiting()
  registration.addEventListener('updatefound', () => {
    const installing = registration.installing
    installing?.addEventListener('statechange', () => {
      // Only an *update* waits: on first install there is no controller yet.
      if (installing.state === 'installed' && navigator.serviceWorker.controller) onWaiting()
    })
  })
}

/** Update policy: never during an active crossing, and only on the landing page, where the visitor chooses to install. */
export function shouldShowUpdateBanner(pathname: string, crossingActive: boolean, updateWaiting: boolean): boolean {
  return updateWaiting && pathname === '/' && !crossingActive
}

/** Activates a waiting worker; only reachable through the banner gated by shouldShowUpdateBanner. */
export function applyUpdate(registration: ServiceWorkerRegistration) {
  navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true })
  registration.waiting?.postMessage({ type: 'SKIP_WAITING' })
}

export function askPrecacheInfo(worker: ServiceWorker, timeoutMs = 3000): Promise<PrecacheInfo> {
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel()
    const timer = setTimeout(() => reject(new Error('Le service worker ne répond pas.')), timeoutMs)
    channel.port1.onmessage = (event) => {
      clearTimeout(timer)
      resolve(event.data as PrecacheInfo)
    }
    worker.postMessage({ type: 'GET_PRECACHE_INFO' }, [channel.port2])
  })
}

export function waitForController(timeoutMs = 5000): Promise<ServiceWorker | null> {
  const sw = navigator.serviceWorker
  if (!sw) return Promise.resolve(null)
  if (sw.controller) return Promise.resolve(sw.controller)
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(sw.controller), timeoutMs)
    sw.addEventListener('controllerchange', () => {
      clearTimeout(timer)
      resolve(sw.controller)
    }, { once: true })
  })
}
