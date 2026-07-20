# Feature: App Foundation

**Status:** Implemented

---

## Summary

Secure Electron desktop shell with context-isolated renderer, typed preload bridge, and `app:health` IPC channel.

## Business context

Foundation for all subsequent features. Establishes security model and IPC contract pattern every other feature extends.

## User story

> As a developer, I want a desktop app that opens without exposing Node.js to the renderer so that the app is safe to run against untrusted or remote databases.

## Scope

### In scope

- `BrowserWindow` with `contextIsolation`, `sandbox`, `nodeIntegration: false`, `webSecurity: true`
- React renderer bootstrapped with `ErrorBoundary` and React Query provider
- Typed preload bridge exposed as `window.dbBrowser`
- IPC allowlist enforced at handler registration; only enumerated channels handled
- `app:health` IPC channel returning app name, version, status, timestamp
- Structured JSON logger (main process) with credential sanitization

### Out of scope

- Database connectivity (see `schema-explorer.md`, `easy-query.md`)
- Saved connections (see `connection-management.md`)

## Main flow

1. Electron starts; `app.on("ready")` fires.
2. Services instantiated: `AppService`, `DbService`, `ConnectionStoreService`.
3. IPC handlers registered against explicit allowlist.
4. `createMainWindow()` opens `BrowserWindow` with security flags set.
5. Renderer loads; preload bridge bound via `contextBridge.exposeInMainWorld("dbBrowser", api)`.
6. Renderer calls `window.dbBrowser.app.health()` → IPC → `AppService.getHealth()` → validated response returned.

## Failure cases

| Condition | Expected behavior |
|-----------|------------------|
| IPC channel not in allowlist | Handler throws `"IPC channel is not allowed."` |
| Health response fails Zod parse | `ZodError` thrown; IPC returns error to renderer |
| Window closed on non-macOS | `app.quit()` called |

## Acceptance criteria

- [x] `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true` set on `BrowserWindow`
- [x] `window.dbBrowser` is defined in renderer; `window.process` is not
- [x] `app:health` returns `{ status: "ok", appName, version, timestamp }`
- [x] `allowedIpcChannels` enumerates only explicitly registered channels
- [x] Log output never contains plaintext passwords — `sanitizeLogData` redacts `password`, `encryptedPassword`, `connectionString`, `sslClientKey`
- [x] Unit test: `AppHealthSchema` parses valid payload
- [x] Unit test: `allowedIpcChannels` matches expected channel list
- [x] Unit test: `sanitizeLogData` redacts credential keys recursively
- [x] E2E: renderer shows `Connections` heading; `window.dbBrowser` defined; `process` not in window

## Examples

```ts
// Renderer
const health = await window.dbBrowser.app.health();
// { status: "ok", appName: "Kangaroo DB", version: "0.1.0", timestamp: "..." }
```

## Open questions

- None.

## Resolved decisions

| Question | Decision | Date |
|----------|----------|------|
| Password storage | Passwords never persisted; stripped before writing to SQLite | 2026-07 |
| IPC security model | Explicit allowlist at both registration and invocation time | 2026-07 |
