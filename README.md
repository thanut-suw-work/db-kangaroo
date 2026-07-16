# Local PostgreSQL Browser

Milestone 1 foundation for a local-first PostgreSQL database browser.

## Run

```bash
npm install
npm start
```

## Verify

```bash
npm run typecheck
npm run lint
npm test
npm run test:e2e
```

## Current Scope

- Secure Electron `BrowserWindow` setup.
- React application shell with sidebar and workspace regions.
- Typed preload bridge exposed as `window.dbBrowser`.
- Explicit IPC allowlist with the first `app:health` contract.
- Unit and Playwright smoke-test configuration.

PostgreSQL connectivity starts in later milestones.
