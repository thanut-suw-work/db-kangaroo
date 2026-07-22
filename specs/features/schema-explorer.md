# Schema Explorer

## Status

Implemented

Status lifecycle: `Draft -> Ready -> In Progress -> Implemented`

## Change type

New feature

## Related feature

- [Saved Connections](saved-connections.md)

## Objective

Let users inspect schemas, tables, and columns from the currently selected PostgreSQL connection without writing SQL manually.

## Actors

- Developer or database user exploring a PostgreSQL database.

## Preconditions

- The desktop app is running.
- A saved connection profile is selected for the current session.
- The selected connection includes a password for the current session when required by PostgreSQL.

## Main flow

1. The actor selects a connection profile.
2. The system switches to the Explorer workspace.
3. The system connects to PostgreSQL using the selected profile.
4. The system loads non-system schemas and tables from `information_schema.tables`.
5. The system loads columns from `information_schema.columns`.
6. The system groups tables by schema and attaches ordered column metadata to each table.
7. The actor views schemas, tables, column names, data types, nullability, and default values.
8. The actor may refresh the Explorer data for the selected profile.
9. The actor may open a table in Easy Query.

## Failure cases

- No selected connection: the Explorer workspace remains unavailable or prompts the actor to connect a profile.
- Browse failure: the system clears stale browser data and shows the database error.
- Empty database scope: the system shows no non-system schemas or tables.

## Acceptance criteria

### AC-001

Given a selected connection profile  
When the Explorer workspace loads  
Then the system requests schema metadata for that profile  
And displays returned schemas, tables, and columns

### AC-002

Given metadata includes columns for a table  
When the table is displayed  
Then columns appear in ordinal order  
And include data type, nullability, and default value when available

### AC-003

Given Explorer metadata was loaded  
When the actor refreshes the workspace  
Then the system reloads schema metadata for the selected connection

### AC-004

Given the actor chooses a table from Explorer  
When the actor opens it in Easy Query  
Then the system selects that schema/table for query preview  
And switches to the Easy Query workspace

## Examples

- A selected database with `public.users` and `public.orders` shows a `public` schema containing both tables.
- A nullable `email` column displays as nullable with its PostgreSQL data type.

## Out of scope

- Editing schemas, tables, or columns.
- Showing PostgreSQL system schemas.
- Running arbitrary SQL.
- Visualizing relationships or query plans.

## Resolved decisions

Record clarification answers and implementation-time decisions here. Keep history; do not delete prior entries.

### Pre-Ready clarifications

- Baseline specification was created directly as Implemented from existing shipped behavior during repository adoption.

### Business ambiguity

- None yet.

## Open questions

Keep every question in this list. Prefix each item with `unresolved:` or `fulfilled:`. Do not delete fulfilled items.

Any `unresolved:` item blocks status `Ready` and blocks implementation.

- fulfilled: Should schema editing be part of this baseline? -> No. Existing behavior is read-only metadata browsing.

## Change history

- 2026-07-23: Created as Implemented from existing behavior — baseline adoption pass.
