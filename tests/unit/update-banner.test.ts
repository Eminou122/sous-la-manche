import { describe, expect, it } from 'vitest'
import { shouldShowUpdateBanner } from '../../src/lib/offline/serviceWorker'

describe('update banner policy', () => {
  it.each<[string, boolean, boolean, boolean]>([
    ['/', false, true, true],
    ['/', true, true, false], // never during an active crossing
    ['/prepare', false, true, false], // landing page only
    ['/crossing', false, true, false],
    ['/', false, false, false], // nothing waiting
  ])('path=%s active=%s waiting=%s → %s', (path, active, waiting, expected) => {
    expect(shouldShowUpdateBanner(path, active, waiting)).toBe(expected)
  })
})
