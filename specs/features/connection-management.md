# Feature: Connection Management

**Status:** Implemented

---

## Summary

Save, list, and update named database connection profiles in a local SQLite store, without persisting passwords.

## Business context

Users connect to the same databases repeatedly. Saved profiles remove the need to re-enter host/port/database on every session.

## User story

> As a developer, I want to save connection profiles locally so that I can reconnect to frequently used databases without re-entering credentials each time.

## Scope

### In scope

- Create a named connection profile (host, port, database, username, SSL mode)
- List saved profiles ordered by last-updated descending
- Update an existing profile by ID
- Profiles stored in `{userData}/connections.sqlite` via better-sqlite3
- Passwords never persisted; stripped to empty string on write and read

### Out of scope

- Delete connection (not yet implemented)
- Password vault or encrypted credential storage
- Connection profile import/export

## Main flow

**Create:**
1. User fills connection form in renderer, clicks "Save connection".
2. Renderer calls `window.dbBrowser.connections.create(config)`.
3. IPC → `connections:create` handler validates config with `DbConnectionConfigSchema.parse()`.
4. `ConnectionStoreService.createConnection()` assigns `randomUUID()` id, strips password, inserts row.
5. Returned `SavedConnection` validated with `SavedConnectionSchema.parse()` before IPC response.

**List:**
1. Renderer calls `window.dbBrowser.connections.list()` on mount.
2. IPC → `connections:list` → `ConnectionStoreService.listConnections()`.
3. Rows mapped to `SavedConnection`; password field always `""`.

**Update:**
1. User edits profile, clicks save.
2. Renderer calls `window.dbBrowser.connections.update(id, config)`.
3. Handler validates via `UpdateConnectionRequestSchema.parse()`.
4. `ConnectionStoreService.updateConnection()` verifies ID exists, updates row, returns updated profile.

## Failure cases

| Condition | Expected behavior |
|-----------|------------------|
| `create` with invalid config | `ZodError` — IPC returns error |
| `update` with unknown ID | `ConnectionStoreService` throws `"Connection not found."` |
| `update` with invalid config | `ZodError` — IPC returns error |
| SQLite file unreadable | Unhandled error propagates; app fails to start |

## Acceptance criteria

- [x] Profile created with UUID id, `createdAt`, `updatedAt` ISO timestamps
- [x] Password field is `""` on every returned `SavedConnection`
- [x] List ordered by `updated_at DESC, name ASC`
- [x] `update` with unknown ID throws `"Connection not found."`
- [x] SQLite uses WAL journal mode
- [x] `connections.sqlite` created in Electron `userData` path
- [x] IPC channels `connections:list`, `connections:create`, `connections:update` in `allowedIpcChannels`
- [x] E2E: save a profile → profile name and `user@host:port/db` summary visible in sidebar

## Examples

```ts
// Create
const saved = await window.dbBrowser.connections.create({
  name: "Dev DB",
  host: "localhost",
  port: "5432",
  database: "app_dev",
  username: "postgres",
  password: "secret",  // stripped — not stored
  sslMode: "prefer",
});
// saved.password === ""

// List
const profiles = await window.dbBrowser.connections.list();
```

## Open questions

- None.

## Resolved decisions

| Question | Decision | Date |
|----------|----------|------|
| Password storage | Never persisted; always `""` in returned object | 2026-07 |
| Storage backend | better-sqlite3 in userData dir; WAL mode | 2026-07 |
| Delete operation | Deferred — not yet specified | 2026-07 |
