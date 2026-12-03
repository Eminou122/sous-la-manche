import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const ROUTES = [
  ['/', 'Sous la Manche'],
  ['/prepare', 'Préparer la traversée'],
  ['/crossing', 'Traversée'],
  ['/crossing/museum', 'Musée embarqué'],
  ['/crossing/museum/ocean-2046', 'Exposition : ocean-2046'],
  ['/crossing/hunt', 'Chasse au trésor'],
  ['/arrival', 'Arrivée'],
  ['/jury', 'Démonstration jury'],
] as const

for (const [path, heading] of ROUTES) {
  test(`${path} loads directly (HTTP 200) with no axe violations`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
    const axe = await new AxeBuilder({ page }).analyze()
    expect(axe.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
  })
}
