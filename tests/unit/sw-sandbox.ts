import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import vm from 'node:vm'

export const SW_TEMPLATE = readFileSync(join(import.meta.dirname, '../../public/sw.js'), 'utf8')

type Handler = (event: unknown) => void

/** Runs a service-worker source in a sandbox with fake `self`, `caches` and `fetch`. */
export function loadServiceWorker(source: string, fakes: { caches?: unknown; fetch?: unknown } = {}) {
  const handlers: Record<string, Handler> = {}
  const self = {
    location: { origin: 'https://slm.test' },
    addEventListener: (type: string, handler: Handler) => (handlers[type] = handler),
    clients: { claim: async () => {} },
    skipWaiting: () => {},
  }
  const context = vm.createContext({ self, URL, Response, Headers, caches: fakes.caches, fetch: fakes.fetch })
  vm.runInContext(source, context)
  return {
    handlers,
    fn: context as unknown as {
      isValidPrecacheResponse: (url: string, response: Response) => boolean
      isAppRoute: (pathname: string) => boolean
    },
  }
}

/** Dispatches an extendable event and resolves with the promise passed to waitUntil. */
export function dispatch(handler: Handler, extra: object = {}): Promise<unknown> {
  let pending: Promise<unknown> = Promise.resolve()
  handler({ ...extra, waitUntil: (p: Promise<unknown>) => (pending = p) })
  return pending
}
