# Feature: SQL Editor

**Status:** Draft

---

## Summary

Run arbitrary read/write SQL against the active PostgreSQL connection from a dedicated SQL Editor workspace with Monaco input and tabular or mutation feedback.

## Business context

Easy Query covers table previews only. Developers need to run custom `SELECT`, `INSERT`, `UPDATE`, and `DELETE` without leaving the app. This is the first step toward the full SQL editor milestone in `ai/context/product.md`.

## User story

> As a developer, I want to write and execute SQL statements against my connected database so that I can inspect and modify data beyond simple table previews.

## Scope

### In scope

- New sidebar tab: **SQL Editor** (unlocked when a connection is selected, same as Explorer and Easy Query)
- Monaco editor for SQL input (syntax highlighting; no autocomplete in v1)
- Execute **one statement** at a time via Run button or `Cmd/Ctrl+Enter`
- Allowed statement types:
  - `SELECT` (including `WITH` … `SELECT`)
  - `INSERT`
  - `UPDATE`
  - `DELETE`
- Rejected statement types (server-side guard before execution):
  - DDL: `CREATE`, `ALTER`, `DROP`, `TRUNCATE`
  - Administrative: `GRANT`, `REVOKE`, `COPY`, `VACUUM`, `REINDEX`, `CLUSTER`
  - Multi-statement batches (more than one statement separated by `;`)
- IPC channel `db:executeQuery` with Zod-validated request/response
- `SELECT` results: `{ kind: "rows", columns, rows, sql, rowCount }` — same tabular shape as Easy Query, plus total row count
- `SELECT` row cap: 500 rows maximum (server enforces; excess rows discarded, `truncated: true` in response)
- DML results: `{ kind: "command", sql, rowCount, commandTag }` (e.g. `INSERT 0 1`)
- Errors from PostgreSQL surfaced to renderer as IPC errors with message text
- DB client always closed in `finally` block
- Unit tests for contract schemas, statement guard, and IPC allowlist entry

### Out of scope

- Monaco autocomplete, schema-aware suggestions, or linting
- Query history persistence (History tab remains placeholder)
- Multiple editor tabs or saved snippets
- `EXPLAIN`, `CALL`, stored procedures, or `SELECT … INTO`
- DDL and other rejected statement types (see above)
- Parameterized queries / bind variables
- Export results
- Non-PostgreSQL engines
- Transaction controls (BEGIN/COMMIT/ROLLBACK UI)
- Auto-format SQL

## Main flow

1. User selects a connection on the Connections view.
2. User opens **SQL Editor** from the sidebar.
3. User types SQL in Monaco (default placeholder: `select * from "public"."users" limit 10;`).
4. User clicks **Run** or presses `Cmd/Ctrl+Enter`.
5. Renderer calls `window.dbBrowser.db.executeQuery(config, { sql })`.
6. IPC → `db:executeQuery` → input validated: `DbConnectionConfigSchema` + `DbExecuteQueryRequestSchema`.
7. `DbService.executeQuery()`:
   - Trims input; rejects empty string.
   - Rejects multi-statement input (more than one non-comment statement).
   - Classifies leading keyword; rejects disallowed types.
   - For `SELECT`: executes query; if result exceeds 500 rows, returns first 500 with `truncated: true`.
   - For DML: executes and returns `rowCount` + `commandTag`.
8. Output validated with `DbExecuteQueryResultSchema`, returned to renderer.
9. Renderer shows:
   - **rows** kind → paginated results table (reuse Easy Query results UI patterns)
   - **command** kind → success panel with `commandTag` and affected row count

## Failure cases

| Condition | Expected behavior |
|-----------|-------------------|
| No connection selected | Renderer blocks Run; shows "Connect a profile before running SQL." |
| Empty or whitespace-only SQL | `ZodError` — `sql` must be non-empty after trim |
| SQL exceeds 100 KB | `ZodError` — `z.string().max(102_400)` |
| Multiple statements (`;` separating two statements) | IPC error: "Only one SQL statement is allowed per execution." |
| Disallowed keyword (DDL, etc.) | IPC error: "Statement type is not allowed." |
| Invalid PostgreSQL syntax | `pg` query error propagates as IPC error |
| DB unreachable | `pg` client error propagates as IPC error |
| `SELECT` returns 0 rows | Valid response with empty `rows` array |
| Result fails output parse | `ZodError` thrown in handler |

## Acceptance criteria

- [ ] `SQL Editor` appears in sidebar; locked until connection selected
- [ ] Monaco editor renders with SQL syntax highlighting
- [ ] `Cmd/Ctrl+Enter` and Run button both trigger execution
- [ ] `db:executeQuery` in `allowedIpcChannels` and `IpcChannelSchema`
- [ ] Request validated with `DbExecuteQueryRequestSchema` (`sql: string`, 1–102400 chars)
- [ ] Response validated with discriminated union `DbExecuteQueryResultSchema` (`kind: "rows" | "command"`)
- [ ] `SELECT` results capped at 500 rows; `truncated: true` when capped
- [ ] `INSERT` / `UPDATE` / `DELETE` return `kind: "command"` with `rowCount` and `commandTag`
- [ ] DDL and multi-statement input rejected before DB execution
- [ ] `columns` derived from `result.fields`, not first row keys
- [ ] DB client always closed in `finally` block
- [ ] At least one unit test covers statement guard logic
- [ ] At least one unit test covers `DbExecuteQueryResultSchema` parsing for both kinds

## Examples

### SELECT

```ts
const result = await window.dbBrowser.db.executeQuery(config, {
  sql: 'select id, email from "public"."users" where active = true;',
});
// {
//   kind: "rows",
//   columns: ["id", "email"],
//   rows: [{ id: 1, email: "a@b.com" }, ...],
//   sql: 'select id, email from "public"."users" where active = true;',
//   rowCount: 42,
//   truncated: false,
// }
```

### INSERT

```ts
const result = await window.dbBrowser.db.executeQuery(config, {
  sql: `insert into "public"."users" (email) values ('new@example.com');`,
});
// {
//   kind: "command",
//   sql: `insert into "public"."users" (email) values ('new@example.com');`,
//   rowCount: 1,
//   commandTag: "INSERT 0 1",
// }
```

### Rejected DDL

```ts
await window.dbBrowser.db.executeQuery(config, {
  sql: 'drop table "public"."users";',
});
// throws IPC error: "Statement type is not allowed."
```

## Open questions

- Should `SELECT` without `LIMIT` show a warning in the UI before running, or silently enforce the 500-row cap server-side only?
- Should semicolons inside string literals count toward multi-statement detection, or is a simple `;`-split guard sufficient for v1?

## Resolved decisions

| Question | Decision | Date |
|----------|----------|------|
| UI location | New sidebar tab: SQL Editor | 2026-07 |
| Editor | Monaco (`@monaco-editor/react`, already in dependencies) | 2026-07 |
| Allowed statements | SELECT, INSERT, UPDATE, DELETE only | 2026-07 |
| Multi-statement | Reject — one statement per execution | 2026-07 |
| SELECT row cap | 500 rows (matches Easy Query max) | 2026-07 |
| Result shape | Discriminated union: `kind: "rows"` or `kind: "command"` | 2026-07 |

## Implementation notes

- Reuse Easy Query results table and pagination in `app-shell.tsx` where possible.
- Statement guard should inspect the first significant token after stripping comments and whitespace; use a denylist for blocked keywords.
- `WITH` … `SELECT` should classify as `SELECT`.
- Do not log raw SQL containing potential secrets — log channel name and statement kind only.
- IPC contract changes belong in `src/shared/contracts/app.ts` (approval-required).
