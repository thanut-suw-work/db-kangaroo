# Easy Query Preview

## Status

Implemented

Status lifecycle: `Draft -> Ready -> In Progress -> Implemented`

## Change type

New feature

## Related feature

- [Schema Explorer](schema-explorer.md)
- [Saved Connections](saved-connections.md)

## Objective

Let users preview rows from a selected PostgreSQL table through a constrained query builder without writing SQL manually.

## Actors

- Developer or database user previewing table data.

## Preconditions

- The desktop app is running.
- A connection profile is selected for the current session.
- Schema Explorer has provided at least one available table, or the actor has otherwise selected a schema/table in the Easy Query workspace.

## Main flow

1. The actor opens Easy Query from the navigation or from a table in Explorer.
2. The system shows the selected table and preview limit.
3. The actor chooses a limit from 1 to 500.
4. The actor runs the preview.
5. The system executes a generated `select * from <schema>.<table> limit <limit>` query using quoted identifiers.
6. The system returns result columns, rows, and generated SQL.
7. The system displays rows in a paginated result table.
8. The actor may change page size or page through the returned rows.

## Failure cases

- No connection or table selected: the system tells the actor to connect a profile and choose a table before running a query.
- Query failure: the system clears stale query results and shows the database error.
- Empty result set: the system shows the generated columns and no rows when PostgreSQL returns no rows.
- Invalid limit outside the contract: the request is rejected by the shared contract.

## Acceptance criteria

### AC-001

Given a selected connection and table  
When the actor runs Easy Query with a valid limit  
Then the system previews rows from that table  
And shows the generated SQL

### AC-002

Given a table or schema name contains special characters  
When the preview SQL is generated  
Then the system quotes identifiers before execution

### AC-003

Given query results contain more rows than the selected page size  
When the result table renders  
Then the system shows the current page range  
And lets the actor move between pages within the returned rows

### AC-004

Given no table is selected  
When the actor runs Easy Query  
Then the system rejects the action with a user-visible message  
And no database query is executed

## Examples

- Selecting `public.users` with limit `100` runs a generated preview equivalent to `select * from "public"."users" limit 100` and displays returned rows.
- Changing page size from 25 to 50 changes how many returned rows are shown per page without rerunning the query.

## Out of scope

- Arbitrary SQL editing.
- Filtering, sorting, joins, mutations, or exports.
- Query history persistence.
- Streaming large result sets beyond the constrained preview result.

## Resolved decisions

Record clarification answers and implementation-time decisions here. Keep history; do not delete prior entries.

### Pre-Ready clarifications

- Baseline specification was created directly as Implemented from existing shipped behavior during repository adoption.

### Business ambiguity

- None yet.

## Open questions

Keep every question in this list. Prefix each item with `unresolved:` or `fulfilled:`. Do not delete fulfilled items.

Any `unresolved:` item blocks status `Ready` and blocks implementation.

- fulfilled: Should arbitrary SQL execution be included in this baseline? -> No. Existing behavior supports constrained table preview only.

## Change history

- 2026-07-23: Created as Implemented from existing behavior — baseline adoption pass.
