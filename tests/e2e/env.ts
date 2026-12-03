import { tmpdir } from 'node:os'
import { join } from 'node:path'

/** Set BASE_URL to run the same suite against a deployed preview (local-only tests are then skipped). */
export const REMOTE = Boolean(process.env.BASE_URL)
export const PORT = 4321
export const ROOT = join(import.meta.dirname, '..', '..')
/** The local server appends every request path here, so tests can see what really reached the network. */
export const REQUEST_LOG = join(tmpdir(), 'sous-la-manche-requests.log')
