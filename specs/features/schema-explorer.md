# Feature: Schema Explorer

**Status:** Implemented

---

## Summary

Browse a connected PostgreSQL database's schemas, tables, and columns in a tree view.

## Business context

Before querying, users need visibility into what schemas, tables, and columns exist. Explorer provides that structural overview without writing SQL.

## User story

> As a developer, I want to browse the schemas and tables in a connected database so that I know what data is available before writing queries.

## Scope

### In scope

- List all non-system schemas (`table_schema` not in `pg_catalog`, `information_schema`)
- For each schema: list tables and views with `table_type`
- For each table: list columns with name, data type, nullability, ordinal position, default value
- Data fetched via two parallel `information_schema` queries

### Out of scope

- Row-level data preview (see `easy-query.md`)
- Index, constraint, or foreign-key metadata
- Non-PostgreSQL engines (planned; see `ai/context/product.md`)
- Refresh without reconnecting

## Main flow

1. User selects a saved connection and clicks "Connect" (or equivalent trigger in UI).
2. Renderer calls `window.dbBrowser.db.browse(config)`.
3. IPC → `db:browse` → `DbService.browse(config)`.
4. Two parallel queries fire against `information_schema.tables` and `information_schema.columns`.
5. Columns grouped by `schema.table` key; tables grouped by schema.
6. Result assembled as `DbBrowseResult { schemas: DbSchema[] }`, validated, returned.
7. Renderer displays schema tree.

## Failure cases

| Condition | Expected behavior |
|-----------|------------------|
| Invalid connection config | `ZodError` from `DbConnectionConfigSchema.parse()` |
| DB unreachable / bad credentials | `pg` client error propagates as IPC error |
| No user schemas exist | `schemas: []` returned; empty state shown |
| Result fails output Zod parse | `ZodError` thrown in handler |

## Acceptance criteria

- [x] `db:browse` returns `DbBrowseResult` with `schemas → tables → columns` hierarchy
- [x] System schemas (`pg_catalog`, `information_schema`) excluded
- [x] Column fields: `schema`, `table`, `name`, `dataType`, `isNullable`, `ordinalPosition`, `defaultValue`
- [x] Tables ordered by `table_schema, table_name`; columns ordered by `ordinal_position`
- [x] Input validated with `DbConnectionConfigSchema.parse()`; output with `DbBrowseResultSchema.parse()`
- [x] DB client always closed in `finally` block
- [x] `db:browse` in `allowedIpcChannels`

## Examples

```ts
const result = await window.dbBrowser.db.browse(config);
// {
//   schemas: [{
//     name: "public",
//     tables: [{
//       schema: "public", name: "users", type: "BASE TABLE",
//       columns: [{ name: "id", dataType: "uuid", isNullable: false, ordinalPosition: 1, defaultValue: null }, ...]
//     }]
//   }]
// }
```

## Open questions

- None.

## Resolved decisions

| Question | Decision | Date |
|----------|----------|------|
| Query strategy | Two parallel `information_schema` queries joined in memory | 2026-07 |
| System schema exclusion | Hardcoded exclusion list in SQL `WHERE` clause | 2026-07 |
