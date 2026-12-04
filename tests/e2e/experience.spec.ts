import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { EXHIBITS } from '../../src/content/exhibits'
import { prepareOffline } from './helpers'

const h1 = (page: Page, name: string | RegExp) => page.getByRole('heading', { level: 1, name })

async function expectNoAxeViolations(page: Page) {
  const axe = await new AxeBuilder({ page }).analyze()
  expect(axe.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
}

test('museum: 6 rooms, room pages, quiz, visits counted, bilingual', async ({ page }) => {
  await page.goto('/crossing/museum')
  await expect(page.locator('[data-exhibit]')).toHaveCount(6)
  await page.locator('[data-exhibit="trois-tunnels"]').scrollIntoViewIfNeeded()
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.locator('[data-exhibit="trois-tunnels"]').click()
  await expect(h1(page, 'Trois tunnels, pas un seul')).toBeVisible()
  // A new page opens at the top, not where the list was scrolled to.
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  await page.getByRole('button', { name: 'Environ 5 km' }).click()
  await expect(page.getByTestId('quiz')).toContainText('Pas tout à fait')
  await page.getByRole('button', { name: 'Environ 50 km' }).click()
  await expect(page.getByTestId('quiz')).toHaveAttribute('data-solved', 'true')
  await expect(page.getByTestId('quiz')).toContainText('sans étoile cette fois')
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

  // Team setup: two players take turns.
  await expect(page.getByTestId('hunt')).toHaveAttribute('data-state', 'setup')
  await page.getByRole('textbox', { name: 'Joueur 1' }).fill('Léa')
  await page.getByRole('textbox', { name: 'Joueur 2' }).fill('Tom')
  await page.getByRole('button', { name: 'C’est parti !' }).click()
  await expect(page.getByTestId('hunt')).toHaveAttribute('data-state', 'playing')
  await expectNoAxeViolations(page)

  const clue = page.getByTestId('clue')
  // 1 · True or false. A wrong answer, then the hint points to the room that holds the answer.
  await page.getByRole('button', { name: 'Faux', exact: true }).click()
  await expect(page.getByText('Pas encore ! Essayez encore.')).toBeVisible()
  await page.getByRole('button', { name: 'Indice', exact: true }).click()
  await expect(page.getByRole('link', { name: /Deux siècles de rêves/ })).toHaveAttribute('href', '/crossing/museum/le-reve')
  await page.getByRole('button', { name: 'Vrai', exact: true }).click()
  await expect(page.getByText('Bravo Léa ! Lettre C trouvée (+1).')).toBeVisible()
  await page.getByRole('button', { name: 'Passer le téléphone à Tom' }).click()

  // 2 · Put in order: 1802, 1986, 1990, 1994.
  await expect(clue).toHaveAttribute('data-kind', 'order')
  for (const name of ['Premier projet, avec des chevaux', 'Traité de Canterbury', 'Jonction des tunneliers sous la mer', 'Inauguration par la reine et le président']) {
    await clue.getByRole('button', { name, exact: true }).click()
  }
  await expect(page.getByText('Bravo Tom ! Lettre R trouvée (+2).')).toBeVisible()
  await page.getByRole('button', { name: 'Passer le téléphone à Léa' }).click()

  // 3 · Tap the map, 4 · riddle, 5 · scrambled letters.
  await page.getByRole('button', { name: 'Point B, au milieu de la Manche' }).click()
  await page.getByRole('button', { name: 'Passer le téléphone à Tom' }).click()
  await page.getByRole('button', { name: 'la fumée', exact: true }).click()
  await page.getByRole('button', { name: 'Passer le téléphone à Léa' }).click()
  await expect(clue).toHaveAttribute('data-kind', 'letters')
  for (const letter of 'CRAIE') await page.getByRole('button', { name: `Lettre ${letter}` }).click()
  await expect(page.getByTestId('treasure')).toContainText('CRAIE')
  await expect(page.getByText('Léa · chef de mission')).toBeVisible() // 1 + 2 + 2 = 5 points against Tom's 4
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
