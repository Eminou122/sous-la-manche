import { expect, test } from '@playwright/test'

// Host rules from vercel.json. Runs locally (scripts/serve.ts) and against a preview with BASE_URL.
test.describe('static hosting rules', () => {
  test('a missing script is a genuine 404, not HTML', async ({ request }) => {
    const response = await request.get('/assets/does-not-exist.js')
    expect(response.status()).toBe(404)
    expect(response.headers()['content-type'] ?? '').not.toContain('text/html')
  })

  test('a missing image is a genuine 404, not HTML', async ({ request }) => {
    const response = await request.get('/images/does-not-exist.png')
    expect(response.status()).toBe(404)
    expect(response.headers()['content-type'] ?? '').not.toContain('text/html')
  })

  test('an unknown app path falls back to the SPA shell', async ({ request }) => {
    const response = await request.get('/crossing/museum/anything')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('text/html')
  })

  test('sw.js and the probe are served with no-cache; sw.js carries an injected manifest', async ({ request }) => {
    const sw = await request.get('/sw.js')
    expect(sw.headers()['cache-control']).toContain('no-cache')
    expect(sw.headers()['content-type']).toContain('javascript')
    const body = await sw.text()
    expect(body).not.toContain("'dev' /* __SLM_VERSION__ */")
    expect(body).toMatch(/const VERSION = "[0-9a-f]{16}"/)
    expect(body).not.toMatch(/"\/sw\.js"|"\/probe\.txt"/)
    const probe = await request.get('/probe.txt')
    expect(probe.status()).toBe(200)
    expect(probe.headers()['cache-control']).toContain('no-cache')
  })
})
