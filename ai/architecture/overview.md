# Architecture Overview

## Process model

Electron multi-process: main (Node.js), preload (isolated bridge), renderer (browser sandbox).

```
src/
  main/         Node.js process — DB access, file I/O, IPC handlers
    ipc/        IPC channel registration
    logging/    Structured JSON logger with credential sanitization
    services/   AppService, DbService, ConnectionStoreService
  preload/      Context bridge — exposes DbBrowserApi to renderer
  renderer/     React app (browser context, no Node access)
    components/
    lib/
  shared/
    contracts/  Zod schemas + inferred types for all IPC payloads
    types/
```

## IPC contract

All cross-process communication goes through `src/shared/contracts/app.ts`.

- `IpcChannelSchema` enumerates allowed channels.
- Every handler validates input with `ZodSchema.parse()` and validates output before returning.
- The preload bridge types come from `DbBrowserApi` (interface in `src/preload/db-browser-api.ts`).
- New channels require: schema entry, handler, bridge method, unit test.

## Data flow

```
Renderer calls window.dbBrowser.db.browse(config)
  → preload bridge invokes ipcRenderer.invoke("db:browse", config)
  → main validates config with DbConnectionConfigSchema.parse()
  → DbService executes query against DB
  → result validated with DbBrowseResultSchema.parse()
  → returned to renderer
```

## Security invariants

- `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true` in renderer.
- CSP set on every `BrowserWindow`.
- Only channels in `allowedIpcChannels` are handled; others throw.
- Credentials never logged — `sanitizeLogData` redacts keys in `secretKeys`.

## State management

- React Query for server-state (IPC call results).
- Zustand for local UI state (selected connection, active view).
- No global mutable singletons in renderer.

## Logging

Structured JSON via `logger` (main process only). All log payloads run through `sanitizeLogData`. Do not log raw `DbConnectionConfig` objects.

## Database drivers

- Current: `pg` (PostgreSQL node-postgres client).
- Future drivers added as new services implementing the same method signatures as `DbService`.

