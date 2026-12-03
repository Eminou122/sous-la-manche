import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { REMOTE, ROOT } from './env'
import { clearRequestLog, prepareOffline, requestsTo } from './helpers'

test('service worker registers, controls the page and the readiness check passes', async ({ page }) => {
  await prepareOffline(page)
  const scriptURL = await page.evaluate(() => navigator.serviceWorker.controller?.scriptURL)
  expect(new URL(scriptURL!).pathname).toBe('/sw.js')
  await expect(page.getByTestId('readiness')).toContainText('Prêt hors ligne')
})

test('readiness is not claimed before verification', async ({ page }) => {
  await page.goto('/prepare')
  await expect(page.getByTestId('readiness')).toHaveAttribute('data-state', 'not-prepared')
  await expect(page.getByTestId('readiness')).not.toContainText('Prêt')
})

test('after preparation: offline reload and offline navigation work', async ({ page, context }) => {
  await prepareOffline(page)
  await context.setOffline(true)

  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: 'Préparer la traversée' })).toBeVisible()
  await expect(page.getByTestId('actual-connectivity')).toHaveAttribute('data-state', 'offline')

  // Client-side navigation.
  for (const [link, heading] of [['Traversée', 'Traversée'], ['Musée', 'Musée embarqué'], ['Chasse au trésor', 'Chasse au trésor'], ['Arrivée', 'Arrivée']]) {
    await page.getByRole('navigation').getByRole('link', { name: link, exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
  }
  // Full document loads, answered by the service worker's app shell.
  for (const [path, heading] of [['/jury', 'Démonstration jury'], ['/crossing/museum/ocean-2046', 'Exposition : ocean-2046'], ['/', 'Sous la Manche']]) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
  }
  // The representative image still renders from the cache.
  await page.goto('/prepare')
  expect(await page.locator('img[src="/images/readiness.svg"]').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
})

test.describe('network behaviour seen by the server', () => {
  test.skip(REMOTE, 'needs the local request log')

  test('the probe always reaches the network (never answered from a cache)', async ({ page }) => {
    await prepareOffline(page)
    clearRequestLog()
    const statuses = await page.evaluate(async () =>
      Promise.all([1, 2].map(async (n) => (await fetch(`/probe.txt?t=${n}`, { cache: 'no-store' })).status)),
    )
    expect(statuses).toEqual([200, 200])
    expect(requestsTo('/probe.txt')).toBe(2)
  })

  test('setOffline() also cuts requests made by the service worker itself', async ({ page, context }) => {
    // Verifies the assumption behind the offline tests rather than trusting it.
    await prepareOffline(page)
    clearRequestLog()
    await context.setOffline(true)
    const result = await page.evaluate(async () => {
      // Not precached, so the service worker forwards it to the network.
      const viaWorker = await fetch('/assets/not-precached.js').then((r) => r.status, () => 'failed')
      const probe = await fetch('/probe.txt?t=offline', { cache: 'no-store' }).then((r) => r.status, () => 'failed')
      return { viaWorker, probe }
    })
    expect(result).toEqual({ viaWorker: 'failed', probe: 'failed' })
    expect(requestsTo('/assets/not-precached.js')).toBe(0)
    expect(requestsTo('/probe.txt')).toBe(0)
  })
})

test.describe('update detection', () => {
  test.skip(REMOTE, 'rewrites the local dist/sw.js; on Vercel this is checked with a second deployment')

  test('a changed sw.js is detected, waits, and activates only on request', async ({ page }) => {
    await prepareOffline(page)
    const firstVersion = await page.getByTestId('readiness').textContent()

    const swPath = join(ROOT, 'dist', 'sw.js')
    const original = readFileSync(swPath, 'utf8')
    try {
      writeFileSync(swPath, original.replace(/const VERSION = "([0-9a-f]+)"/, 'const VERSION = "$1-next"'))
      await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())!.update())
      const isWaiting = () => page.evaluate(async () => Boolean((await navigator.serviceWorker.getRegistration())!.waiting))
      await expect.poll(isWaiting).toBe(true)
      // Banner only on the landing page.
      await expect(page.getByTestId('update-available')).toHaveCount(0)
      await page.goto('/')
      await expect(page.getByTestId('update-available')).toBeVisible()

      // Never during an active crossing: hidden, and the old worker keeps serving across reloads.
      await page.getByRole('button', { name: 'Commencer la traversée' }).click()
      await page.goto('/')
      await expect(page.getByRole('link', { name: 'Resume the current crossing' })).toBeVisible()
      await expect(page.getByTestId('update-available')).toHaveCount(0)
      expect(await isWaiting()).toBe(true)

      // Once no crossing is active, the visitor chooses when to install.
      await page.evaluate(() => localStorage.removeItem('slm.passenger.v1'))
      await page.reload()
      await expect(page.getByTestId('update-available')).toBeVisible()
      await page.getByRole('button', { name: 'Installer' }).click()
      await page.waitForEvent('load')
      await page.goto('/prepare')
      await page.getByRole('button', { name: 'Vérifier la disponibilité hors ligne' }).click()
      await expect(page.getByTestId('readiness')).toContainText('-next')
      expect(await page.getByTestId('readiness').textContent()).not.toBe(firstVersion)
      const cacheNames = await page.evaluate(() => caches.keys())
      expect(cacheNames.filter((name) => name.startsWith('slm-precache-'))).toHaveLength(1)
    } finally {
      writeFileSync(swPath, original)
    }
  })
})
