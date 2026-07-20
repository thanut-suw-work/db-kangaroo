# Testing

## Frameworks

- Unit: Vitest + Testing Library + jsdom (`tests/unit/`)
- E2E: Playwright (`tests/e2e/`)

## Unit tests

- Test service logic and contract schemas in isolation.
- All Zod schemas in `src/shared/contracts/` must have parse tests for valid and invalid inputs.
- Sanitize-log helpers must have unit tests.
- Do not mock IPC or Electron in unit tests — test the service/schema logic directly.

## E2E tests

- Playwright smoke tests cover app launch and critical renderer paths.
- Keep e2e tests minimal — they are slow. Unit-test business logic instead.
- Group related tests in a `test.describe` block per feature (e.g. `SQL Editor`).
- Tests within a describe block run serially and share a single `app` instance — use `beforeAll`/`afterAll` for launch/close.
- E2e tests are renderer-only — no real database required. Assert on UI state: visibility, enabled/disabled, text content, DOM class presence.
- When a feature requires a connected profile, create and connect one in an earlier test within the same describe block.
- Prefer role-based locators (`getByRole`, `getByLabel`, `getByText`) over CSS selectors. Use CSS selectors only for third-party widget containers (e.g. `.monaco-editor`).
- Set generous timeouts for async UI (e.g. Monaco load, IPC round-trips): `{ timeout: 10_000 }`.

### Electron e2e infrastructure

Shared helpers live in `tests/e2e/electron-helpers.ts`. Global setup lives in `tests/e2e/global-setup.ts` and is wired from `playwright.config.ts`.

Use `launchElectronApp()` — not raw `electron.launch({ args: ["."] })`. Use `getAppWindow(app)` — not `app.firstWindow()`.

#### Problems we hit

| Problem | Symptom |
|---------|---------|
| `ELECTRON_RUN_AS_NODE=1` in sandbox/CI | Electron rejects Playwright `--remote-debugging-port=0`; launch fails before any test runs |
| `app.firstWindow()` | Returns detached DevTools window in dev, not app renderer |
| Persisted SQLite connections | Strict-mode locator collisions (`getByText("Dev database")` matches multiple cards) |
| Substring button matching | `getByRole("button", { name: "Connect" })` also matches Connections / Test connection / Save connection |
| No Vite dev server during e2e | Built main loads `http://localhost:5173`; renderer blank without server |
| Port probe on `127.0.0.1` only | Vite binds IPv6 `localhost`; probe false-negative, setup tries second server, port conflict |
| Monaco stuck on `Loading...` | `@monaco-editor/react` default loader never finishes in Electron + Vite without explicit init |
| Reused stale Vite on `:5173` | Old dev server serves bundle without latest renderer changes |

#### Solutions

1. **Launch env** — `electron-helpers.ts` strips `ELECTRON_RUN_AS_NODE` from child env and sets `PWTEST_SKIP_DEVTOOLS=1`.
2. **Isolated profile data** — each launch uses temp `--user-data-dir` so connection state does not leak across runs.
3. **App window selection** — `getAppWindow()` polls `app.windows()` until one shows the `Connections` heading.
4. **DevTools** — `src/main/window.ts` skips `openDevTools` when `PWTEST_SKIP_DEVTOOLS=1` (belt-and-suspenders with window selection).
5. **Vite lifecycle** — `global-setup.ts` kills any process on `:5173`, starts fresh Vite renderer server, waits on host `localhost`, tears down after suite.
6. **Monaco init** — `src/renderer/monaco-setup.ts` calls `loader.config({ monaco })` + `loader.init()` before app render; CSP allows `worker-src 'self' blob:` in `index.html`.
7. **Locator hygiene** — use `{ exact: true }` for button names that are substrings of other labels; use `.first()` when duplicate saved cards possible; scope connect flow with `getByRole("button", { name: "Connect", exact: true })`.
8. **Serial feature flow** — `test.describe.configure({ mode: "serial" })` plus `beforeEach` navigation for dependent SQL Editor steps after connect.

#### Minimal launch pattern

```ts
import { getAppWindow, launchElectronApp, waitForPreloadBridge } from "./electron-helpers";

test.beforeAll(async () => {
  app = await launchElectronApp();
  page = await getAppWindow(app);
  await waitForPreloadBridge(page);
});
```

Mock DB IPC in renderer when needed — no real Postgres:

```ts
await page.evaluate(() => {
  window.dbBrowser.db.browse = async () => ({ schemas: [] });
});
```

## Minimum requirements

- New IPC channels: unit test validating schema round-trip.
- New services: unit test for core happy path and at least one error path.
- New Zod schemas: parse test for valid payload, parse test for invalid payload.
- New workspace views/tabs: e2e test covering tab lock/unlock, navigation, and primary UI elements rendering.

## Running

```bash
npm test            # unit (vitest run)
npm run test:e2e    # e2e (playwright)
```
