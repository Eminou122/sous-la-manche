import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { EXHIBITS } from '../../src/content/exhibits'
import { CLUES } from '../../src/content/hunt'
import { prepareOffline } from './helpers'

const h1 = (page: Page, name: string | RegExp) => page.getByRole('heading', { level: 1, name })

async function expectNoAxeViolations(page: Page) {
  const axe = await new AxeBuilder({ page }).analyze()
  expect(axe.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
}

test('museum: 6 rooms, room pages, quiz, visits counted, bilingual', async ({ page }) => {
  await page.goto('/crossing/museum')
  await expect(page.locator('[data-exhibit]')).toHaveCount(6)
  await page.locator('[data-exhibit="trois-tunnels"]').click()
  await expect(h1(page, 'Trois tunnels, pas un seul')).toBeVisible()
  await page.getByRole('button', { name: 'Environ 5 km' }).click()
  await expect(page.getByTestId('quiz')).toContainText('Pas tout à fait')
  await page.getByRole('button', { name: 'Environ 50 km' }).click()
  await expect(page.getByTestId('quiz')).toHaveAttribute('data-solved', 'true')
  await expectNoAxeViolations(page)

  await page.getByRole('link', { name: /Salle suivante/ }).click()
  await expect(h1(page, 'Votre navette')).toBeVisible()
  await page.getByRole('button', { name: 'English' }).click()
  await expect(h1(page, 'Your shuttle')).toBeVisible()
  await page.getByRole('link', { name: 'Back to the museum' }).first().click()
  await expect(page.getByTestId('museum-progress')).toHaveText('Rooms visited: 2 of 6')
  await expect(page.locator('[data-exhibit="trois-tunnels"]')).toHaveAttribute('data-visited', 'true')
  await expectNoAxeViolations(page)
})

test('treasure hunt: locked until the family break, 5 clues, treasure, arrival souvenir', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Commencer la traversée' }).click()
  await page.getByRole('button', { name: 'Undo: keep French' }).click()
  await page.goto('/crossing/hunt')
  await expect(page.getByTestId('hunt')).toHaveAttribute('data-state', 'locked')

  await page.goto('/jury')
  await page.getByRole('button', { name: 'Déclencher : Pause en famille' }).click()
  await page.goto('/crossing/hunt')
  await expect(page.getByTestId('hunt')).toHaveAttribute('data-state', 'playing')

  // A wrong answer points to the room that holds the answer.
  await page.getByRole('button', { name: CLUES[0].choices[1].fr }).click()
  await expect(page.getByRole('link', { name: /Aller voir la salle/ })).toHaveAttribute('href', '/crossing/museum/le-reve')

  for (const [i, clue] of CLUES.entries()) {
    await expect(page.getByTestId('clue')).toHaveAttribute('data-index', String(i))
    await page.getByRole('button', { name: clue.choices[clue.answer].fr, exact: true }).click()
  }
  await expect(page.getByTestId('treasure')).toContainText('CRAIE')
  await expectNoAxeViolations(page)

  await page.goto('/jury')
  await expect(page.getByTestId('jury-museum')).toContainText('5/5')
  await page.getByRole('button', { name: 'Terminer la traversée maintenant' }).click()
  await page.goto('/arrival')
  await expect(page.getByTestId('souvenir')).toContainText('Mot secret découvert : CRAIE')
  await expectNoAxeViolations(page)
})

test('after preparation, every room and the hunt work offline', async ({ page, context }) => {
  await prepareOffline(page)
  await context.setOffline(true)
  await page.goto('/crossing/museum')
  await expect(page.locator('[data-exhibit]')).toHaveCount(6)
  for (const exhibit of EXHIBITS) {
    await page.goto(`/crossing/museum/${exhibit.id}`)
    await expect(h1(page, exhibit.title.fr)).toBeVisible()
  }
  await page.goto('/crossing/hunt')
  await expect(h1(page, 'Chasse au trésor')).toBeVisible()
  await expect(page.getByTestId('actual-connectivity')).toHaveAttribute('data-state', 'offline')
})
