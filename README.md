# sous-la-manche
An interactive, offline-first Channel Tunnel journey experience for Nuit de l'Info 2026 — Getlink Eurotunnel challenge.

## Development

Requires Node.js 22 or later.

| Command | Purpose |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Development server (no service worker in dev) |
| `npm run build` | Typecheck, Vite build, then inject the precache list into `dist/sw.js` |
| `npm run serve` | Serve `dist/` locally with the same rules as `vercel.json` (port 4173) |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | End-to-end tests (Playwright, Chromium), including real offline reloads |

Run the end-to-end suite against a deployed preview with `BASE_URL=https://<preview-url> npm run test:e2e`; tests that need the local server are skipped.

Offline design and Milestone 0 verification status: [docs/MILESTONE-0.md](docs/MILESTONE-0.md).
Crossing engine, events, language, jury panel (Milestone 1): [docs/MILESTONE-1.md](docs/MILESTONE-1.md).
