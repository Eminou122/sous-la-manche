import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const h1 = (page: Page, name: string) => page.getByRole('heading', { level: 1, name })

async function expectNoAxeViolations(page: Page) {
  const axe = await new AxeBuilder({ page }).analyze()
  expect(axe.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
}

test('British control switches to English with a 10 s undo; the undo survives reload', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Commencer la traversée' }).click()
  await expect(h1(page, 'Crossing')).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByTestId('notices')).toContainText('The interface is now in English')
  await expectNoAxeViolations(page)

  await page.getByRole('button', { name: 'Undo: keep French' }).click()
  await expect(h1(page, 'Traversée')).toBeVisible()
  await page.reload()
  await expect(h1(page, 'Traversée')).toBeVisible()
  await expect(page.getByTestId('elapsed')).toBeVisible() // same crossing restored
  await expect(page.getByTestId('notices')).toBeEmpty() // nothing replayed
})

test('the undo offer disappears after 10 seconds', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  await page.getByRole('button', { name: 'Commencer la traversée' }).click()
  await expect(page.getByRole('button', { name: 'Undo: keep French' })).toBeVisible()
  await page.clock.runFor(10_500)
  await expect(page.getByRole('button', { name: 'Undo: keep French' })).toHaveCount(0)
  await expect(h1(page, 'Crossing')).toBeVisible()
})

test('jury triggers events in any order; the latest transition sets scenario and atmosphere', async ({ page }) => {
  await page.goto('/jury')
  await page.getByRole('button', { name: 'Démarrer une traversée' }).click()
  await expect(page.getByTestId('jury-status')).toHaveAttribute('data-status', 'active')

  // Out of story order: French return first, then tunnel.
  await page.getByRole('button', { name: 'Trigger: Back on the French side' }).click()
  await expect(page.getByTestId('jury-scenario')).toHaveAttribute('data-state', 'connected')
  await page.getByRole('button', { name: 'Déclencher : Passage dans le tunnel' }).click()
  await expect(page.getByTestId('jury-scenario')).toHaveAttribute('data-state', 'offline')
  // Events in quick succession: only the newest card stays on screen.
  await expect(page.getByTestId('notices').locator('[data-event]')).toHaveCount(1)
  await expect(page.getByTestId('notices').locator('[data-event]')).toHaveAttribute('data-event', 'tunnel')
  await expect(page.locator('[data-atmosphere]')).toHaveAttribute('data-atmosphere', 'tunnel')
  await expect(page.getByRole('button', { name: 'Déclencher : Passage dans le tunnel' })).toBeDisabled() // once only
  await expectNoAxeViolations(page)

  // Simulated override, independent from the truthful real-connectivity indicator.
  await page.getByRole('radio', { name: 'connecté' }).check()
  await expect(page.getByTestId('jury-scenario')).toHaveAttribute('data-state', 'connected')
  await expect(page.getByTestId('actual-connectivity')).toHaveAttribute('data-state', 'online')

  await page.getByRole('button', { name: 'Déclencher : Pause en famille' }).click()
  await page.getByRole('button', { name: 'Terminer la traversée maintenant' }).click()
  await expect(page.getByTestId('jury-status')).toHaveAttribute('data-status', 'completed')
  await expect(page).toHaveURL(/\/jury$/) // the jury stays on its panel
  await page.goto('/arrival')
  await expect(page.getByTestId('arrival-state')).toHaveAttribute('data-completed', 'true')
})

test('jury clock at ×60 fires events and pauses when the page is left', async ({ page }) => {
  await page.clock.install()
  await page.goto('/jury')
  await page.getByRole('button', { name: 'Démarrer une traversée' }).click()
  await page.getByRole('button', { name: 'Speed ×60' }).click()
  await page.clock.runFor(8_000)
  await expect(page.getByTestId('jury-clock')).toHaveText(/^0[78]:/)
  await expect(page.locator('tr[data-event="tunnel"]')).toHaveAttribute('data-fired', 'true')

  await page.getByRole('navigation').getByRole('link', { name: 'Crossing', exact: true }).click()
  await page.clock.runFor(60_000) // would be 60 virtual minutes if it kept running
  await page.goBack()
  const saved = await page.getByTestId('jury-clock').textContent()
  expect(saved! < '09:00').toBe(true)
})

test('remous: degraded overlay, short shake, none with reduced motion', async ({ page }) => {
  await page.goto('/jury')
  await page.getByRole('button', { name: 'Démarrer une traversée' }).click()
  await page.getByRole('button', { name: 'Trigger: Turbulence under the Channel' }).click()
  await expect(page.getByTestId('degraded-overlay')).toBeVisible()
  await expect(page.getByTestId('notices')).toContainText('Turbulence under the Channel')

  const animation = () => page.evaluate(() => {
    document.documentElement.classList.add('slm-shake')
    const style = getComputedStyle(document.body)
    return { name: style.animationName, duration: parseFloat(style.animationDuration) * 1000 }
  })
  const normal = await animation()
  expect(normal.name).toBe('slm-shake')
  expect(normal.duration).toBeLessThanOrEqual(500)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect((await animation()).name).toBe('none')
})

test('at 35:00 the passenger is taken to /arrival', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  await page.getByRole('button', { name: 'Commencer la traversée' }).click()
  await expect(page).toHaveURL(/\/crossing$/)
  await page.clock.fastForward('35:01')
  await expect(page).toHaveURL(/\/arrival$/)
  await expect(page.getByTestId('arrival-state')).toHaveAttribute('data-completed', 'true')
  await expect(page.getByTestId('arrival-state')).toContainText('35:00')
})

test('reload after missed events: silent catch-up, activity available but not opened', async ({ page }) => {
  await page.goto('/crossing')
  await page.evaluate(() => {
    const startedAt = Date.now() - 18 * 60_000
    localStorage.setItem('slm.passenger.v1', JSON.stringify({
      id: 'seeded', startedAt, storedElapsedMs: 0, lastObservedAt: startedAt, completedAt: null,
      events: { 'british-control': { at: startedAt, source: 'auto' } },
    }))
  })
  await page.reload()
  await expect(page.getByTestId('hunt-entry')).toBeVisible()
  await expect(page).toHaveURL(/\/crossing$/)
  await expect(page.locator('li[data-event="remous"]')).toHaveAttribute('data-fired', 'true')
  await expect(page.locator('[data-atmosphere]')).toHaveAttribute('data-atmosphere', 'tunnel')
  await expect(page.getByTestId('notices')).toBeEmpty()
  await expect(page.getByTestId('degraded-overlay')).toHaveCount(0)
})

test('clock moved backwards: time freezes and a warning is shown', async ({ page }) => {
  await page.goto('/crossing')
  await page.evaluate(() => {
    const now = Date.now()
    localStorage.setItem('slm.passenger.v1', JSON.stringify({
      id: 'seeded', startedAt: now - 5 * 60_000, storedElapsedMs: 10 * 60_000, lastObservedAt: now + 5 * 60_000, completedAt: null,
      events: { 'british-control': { at: now - 5 * 60_000, source: 'auto' }, tunnel: { at: now - 60_000, source: 'auto' } },
    }))
  })
  await page.reload()
  await expect(page.getByTestId('clock-warning')).toBeVisible()
  await expect(page.getByTestId('elapsed')).toHaveText('10:00')
})

test('jury jumps to French return early: the scheduled tunnel no longer drags the crossing offline', async ({ page }) => {
  await page.clock.install()
  await page.goto('/jury')
  await page.getByRole('button', { name: 'Démarrer une traversée' }).click()
  await page.getByRole('button', { name: 'Trigger: Back on the French side' }).click()
  await page.getByRole('button', { name: 'Vitesse ×60' }).click()
  await page.clock.runFor(8_000) // 07:00 passes on the demo clock
  await expect(page.locator('tr[data-event="tunnel"]')).toContainText('sans effet')
  await expect(page.getByTestId('jury-scenario')).toHaveAttribute('data-state', 'connected')
  await expect(page.locator('[data-atmosphere]')).toHaveAttribute('data-atmosphere', 'normal')
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
})
