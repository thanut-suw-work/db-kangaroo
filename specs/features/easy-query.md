# Feature: Easy Query

**Status:** Implemented

---

## Summary

Fetch up to 500 rows from a selected table with a single click, without writing SQL.

## Business context

The most common first action after discovering a table is "show me some rows." Easy Query satisfies that without requiring the user to open a SQL editor.

## User story

> As a developer, I want to preview rows from a table instantly so that I can verify data without writing a SELECT statement.

## Scope

### In scope

- `SELECT * FROM <schema>.<table> LIMIT <n>` where `n` is 1–500
- Returns column names and rows as `{ columns: string[], rows: Record<string, unknown>[], sql: string }`
- Identifiers double-quoted to prevent SQL injection from schema/table names
- `sql` field in response shows the executed query string

### Out of scope

- Custom WHERE clauses or ORDER BY (use SQL editor when implemented)
- Pagination beyond the limit
- Column filtering or sorting in the response
- Non-PostgreSQL engines (planned)

## Main flow

1. User selects schema and table in Explorer, clicks "Easy Query" (or equivalent).
2. Renderer calls `window.dbBrowser.db.easyQuery(config, { schema, table, limit })`.
3. IPC → `db:easyQuery` → input validated: `DbConnectionConfigSchema` + `DbEasyQueryRequestSchema`.
4. `DbService.easyQuery()` builds parameterized query: `SELECT * FROM "schema"."table" LIMIT $1`.
5. Identifiers sanitized with `quoteIdentifier()` (replaces `"` with `""`).
6. Query executed; result mapped to `{ columns, rows, sql }`.
7. Output validated with `DbEasyQueryResultSchema.parse()`, returned to renderer.

## Failure cases

| Condition | Expected behavior |
|-----------|------------------|
| Invalid config or request | `ZodError` from Zod parse |
| `limit` < 1 or > 500 | `ZodError` — `z.number().int().min(1).max(500)` |
| Table does not exist | `pg` query error propagates as IPC error |
| DB unreachable | `pg` client error propagates as IPC error |
| Result fails output parse | `ZodError` thrown in handler |

## Acceptance criteria

- [x] Limit clamped 1–500 by `DbEasyQueryRequestSchema`
- [x] Schema and table identifiers double-quoted; internal `"` characters escaped
- [x] `limit` passed as query parameter `$1`, not interpolated directly
- [x] Response includes `sql` field showing the human-readable query (limit shown as integer, not `$1`)
- [x] `columns` derived from `result.fields`, not from first row keys
- [x] DB client always closed in `finally` block
- [x] `db:easyQuery` in `allowedIpcChannels`

## Examples

```ts
const result = await window.dbBrowser.db.easyQuery(config, {
  schema: "public",
  table: "users",
  limit: 100,
});
// {
//   columns: ["id", "email", "created_at"],
//   rows: [{ id: "abc", email: "a@b.com", created_at: "..." }, ...],
//   sql: 'select * from "public"."users" limit 100'
// }
```

## Open questions

- None.

## Resolved decisions

| Question | Decision | Date |
|----------|----------|------|
| Identifier quoting | `quoteIdentifier()` — replaces `"` with `""` inside identifiers | 2026-07 |
| Limit as parameter | `$1` in prepared statement to prevent injection on the value | 2026-07 |
| `sql` field format | Human-readable with limit as integer (not `$1`) for display | 2026-07 |
