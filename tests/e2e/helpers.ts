import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { expect, type Page } from '@playwright/test'
import { REQUEST_LOG } from './env'

/** Loads the app online, waits for service-worker control, then runs the readiness verification. */
export async function prepareOffline(page: Page) {
  await page.goto('/prepare')
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 15_000 })
  await page.getByRole('button', { name: 'Vérifier la disponibilité hors ligne' }).click()
  await expect(page.getByTestId('readiness')).toHaveAttribute('data-state', 'ready')
}

export function clearRequestLog() {
  mkdirSync(dirname(REQUEST_LOG), { recursive: true })
  writeFileSync(REQUEST_LOG, '')
}

export function requestsTo(path: string): number {
  appendFileSync(REQUEST_LOG, '')
  return readFileSync(REQUEST_LOG, 'utf8').split('\n').filter((line) => line === path).length
}
