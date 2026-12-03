# Milestone 1 — Crossing engine and core experience

## Modules

| Module | Role |
|---|---|
| `src/lib/storage/storage.ts` | Typed, validated `localStorage` access. One key per concern: `slm.passenger.v1`, `slm.jury.v1`, `slm.language.v1`. |
| `src/lib/crossing/session.ts` | Passenger session, elapsed-time formula, clock-backwards detection. |
| `src/lib/events/events.ts` | Event timetable, idempotent recording, scheduler with silent catch-up. |
| `src/lib/connectivity/scenario.ts` | Simulated crossing scenario (separate from real connectivity and offline readiness). |
| `src/lib/localization/` | `language.ts` (effective-language rules), `messages.ts` (all FR/EN strings; EN is type-checked against FR). |
| `src/lib/jury/juryClock.ts` | Jury virtual clock (pure functions). |
| `src/lib/crossing/engine.ts` | Ties the above to storage; exposes a subscribable snapshot for React. No React imports. |
| `src/app/engine.ts`, `src/app/CrossingRuntime.tsx` | React glue: 1 s tick, cross-tab `storage` sync, notices, undo, shake, arrival navigation. |

## Rules implemented

- **Elapsed**: `min(35 min, max(storedElapsed, now − startedAt))`. `lastObservedAt` keeps the highest wall time seen; `now < lastObservedAt` shows the clock-change warning while elapsed stays frozen. Forward jumps simply count as elapsed time.
- **Events** (relative to departure; design timings, not Getlink's): 00:00 British control, 07:00 tunnel, 10:00 remous, 17:00 family break, 27:00 French return, 35:00 arrival. Recording is idempotent and refused after completion.
- **Catch-up**: an event found more than 5 s late (reload, sleeping tab) is stored with `source: 'catch-up'` at the moment it was scheduled, and produces no notice, shake, overlay or activity opening. Events already stored when a page loads are never replayed. A catch-up arrival still moves the passenger to `/arrival`.
- **Event timestamps**: live, manual and jury events are stamped `max(now, latest + 1)`, so "latest event" comparisons hold even if the clock steps back. Catch-up events are stamped at the moment they were scheduled (`startedAt + offset`), which keeps their true order relative to a manual language choice.
- **Jumping ahead**: tunnel and British control are *superseded* by French return. If French return has already been recorded, a superseded event that comes due on the timetable (auto, catch-up or jury clock) is recorded for the timeline, flagged `superseded`, and changes nothing: no scenario, language, atmosphere or notice. A manual jury trigger is never superseded, so the latest manual transition still wins in any order.
- **Scenario**: jury override if set; otherwise the later of `tunnel` (offline) and `french-return` (connected); default connected. Remous is an 8 s overlay on top, never a base. Tunnel atmosphere follows the story, not the override. Real connectivity (`useActualConnectivity`) is untouched.
- **Language**: the newer of the latest language event (British control → EN, French return → FR) and the manual preference `{lang, at}`. Switcher and undo both write that preference, stamped newer than the latest event, so it survives reloads.
- **Jury clock**: `{virtualElapsedMs, multiplier}` persisted under the jury key; the running anchor lives only in page memory. It runs only while `/jury` is mounted and visible, accrues at the old rate before a multiplier change, is bound to one passenger session (a new crossing restarts it at 0) and fires due events with `source: 'jury-clock'`. Jury code writes passenger state only by recording events.
- **Updates**: the banner shows only on `/` with no active crossing (`shouldShowUpdateBanner`). Nothing activates a waiting worker except the visitor's click.

## Verification

| Requirement | Evidence |
|---|---|
| Session creation/restoration, elapsed, clock backwards, completion | `tests/unit/crossing-engine.test.ts`, `crossing.spec.ts` |
| Scheduling, duplicates, silent catch-up, manual triggers | `tests/unit/crossing-engine.test.ts`, `crossing.spec.ts` |
| Order independence, scenario resolution | `tests/unit/scenario.test.ts`, `crossing.spec.ts` |
| Language switching, persistence, undo | `tests/unit/language.test.ts`, `crossing.spec.ts` |
| Jury multipliers, pause/resume, storage isolation | `tests/unit/jury.test.ts`, `crossing.spec.ts` |
| Arrival transition | `crossing.spec.ts` (Playwright clock, 35:01) |
| Update banner | `tests/unit/update-banner.test.ts`, `offline.spec.ts` |
| Accessibility | axe on all routes, `/crossing` in English, `/jury` in tunnel atmosphere |

## Known limitations

- Each event fires once per crossing. After an early French return, a manual jury tunnel trigger is the only way back offline (besides the override).
- A notice's undo offer lives in page memory: reloading during the 10 s window drops the offer (a chosen undo is persisted).
- Background tabs are throttled by browsers; events reached there more than 5 s late are applied silently.
- Two tabs coordinate through `localStorage` read-modify-write; truly simultaneous writes from two tabs in the same millisecond are not locked.
- Real-phone airplane-mode verification (Milestone 0) is still pending.

## Deployment

- Vercel only builds commits whose Git author has access to the project. Commits authored from the teammate account (`22d3efa`, `eca6c9b`) were blocked ("Git author … must have access to the project on Vercel").
- The Milestone 1 preview is built from this documentation commit, authored by the project owner (the committer field records the machine that created it). Its preview URL is in the commit's Vercel status on GitHub.
- Production is not deployed from this branch.
