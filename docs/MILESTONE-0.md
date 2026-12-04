# Milestone 0 — Technical foundation and offline infrastructure

## How offline works

1. `npm run build` runs `tsc`, `vite build`, then `scripts/generate-precache-manifest.ts`, which scans `dist/` and writes the file list and a content hash (`VERSION`) **into `dist/sw.js`**. Any change to a built file changes `sw.js` bytes, so browsers detect the new version. No manifest is fetched at runtime.
2. `public/sw.js` (the template) precaches every listed file into `slm-precache-<VERSION>`. Each response must be HTTP 200 with a `Content-Type` matching its extension; otherwise install fails and the partial cache is deleted, so readiness can never be claimed on an incomplete cache.
3. Navigations to app routes are answered with the cached `index.html` (app shell); other same-origin GETs are cache-first. `sw.js` and `/probe.txt` are never intercepted.
4. A new version installs and **waits**. The page shows "Mise à jour disponible"; activation happens only when the visitor clicks it (from Milestone 1: only when no crossing is active). Activation deletes older `slm-precache-*` caches and calls `clients.claim()`.
5. `/prepare` runs three runtime checks: the page is controlled by `/sw.js`, every precached URL is in Cache Storage, and a representative image reads back as an image.

Connectivity is measured separately (`src/lib/connectivity`): `navigator.onLine` as a hint, online/offline events, and a same-origin `/probe.txt` request with `cache: 'no-store'`, a unique query string and a 4 s timeout. The simulated crossing scenario and offline readiness are distinct types and do not affect this measurement.

## Hosting rules (`vercel.json`)

- SPA rewrite only for paths with no dot and outside `/assets/`, `/images/`, `/icons/`. Missing scripts and images are real 404s.
- `Cache-Control: no-cache` on `/sw.js` and `/index.html`; `no-cache, no-store` on `/probe.txt`; immutable caching on hashed `/assets/`.
- `scripts/serve.ts` applies these same rules locally (read from `vercel.json`), because `vite preview` answers `index.html` for every missing path and would hide this class of bug. A unit test checks that the rewrite and the service worker's route rule agree.

## Verification status

| Requirement | Status | Evidence |
|---|---|---|
| Development server starts | Verified locally | `npm run dev`, route returns 200 |
| Production build | Verified locally | `npm run build` |
| All routes load | Verified locally | `routes.test.tsx`, `routes.spec.ts` (HTTP 200 + axe, 0 violations) |
| Service worker registers and controls | Verified locally | `offline.spec.ts` |
| Manifest embedded in `dist/sw.js` | Verified locally | `precache-manifest.test.ts`, `hosting.spec.ts` |
| Resources cached and verified | Verified locally | readiness check in `offline.spec.ts` |
| Offline reload and navigation | Verified locally | `offline.spec.ts` (`context.setOffline(true)`) |
| Missing JS → 404, not HTML | Verified locally | `hosting.spec.ts` |
| Missing image not cached as HTML | Verified locally | `hosting.spec.ts`, `sw.test.ts` |
| Probe not served from cache | Verified locally | `offline.spec.ts` (server request log), `sw.test.ts` |
| Update detection | Verified locally | `offline.spec.ts` (rewrites `dist/sw.js`, update waits, activates on request) |
| Vercel preview | **Not verified** | see below |
| New deployment updates the service worker | **Not verified on Vercel** | needs two preview deployments |
| Airplane mode on a real phone | **Not verified** | needs a person with a phone |

The tests were checked against deliberate regressions: a catch-all rewrite makes 2 end-to-end and 9 unit tests fail; removing the service worker's app-shell fallback makes the offline reload test fail (`net::ERR_FAILED`).

## Findings and limitations

- **`context.setOffline(true)` does cut the service worker's own network requests** in Playwright's Chromium (1.65). This is tested, not assumed: with the context offline, a non-precached file requested through the worker and the probe both fail, and the local server receives neither request.
- Service-worker tests run in Chromium only (Playwright supports service workers only there). Firefox and Safari are untested.
- Offline behaviour depends on the first online visit completing the install. `/prepare` reports "not controlled" until then; reloading fixes it.
- Navigations are always answered from the cached shell, so a new deployment reaches visitors only through the service-worker update, not by reloading. This is intended.
- The update banner currently appears on every page. Restricting it to the landing page when no crossing is active belongs to Milestone 1, once sessions exist.
- `lucide-react` is used only for the connectivity icon so far.

## Deployment verification

- Vercel project connected to the repository.
- Preview deployment verification pending.
- Real-device airplane-mode verification pending.
