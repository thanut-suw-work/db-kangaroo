# Raw Query

## Status

Implemented

Status lifecycle: `Draft -> Ready -> In Progress -> Implemented`

- `Draft`: incomplete, unapproved, or has unresolved open questions; implementation is blocked.
- `Ready`: all open questions are `fulfilled`, acceptance criteria are testable, and the user has approved the specification.
- `In Progress`: implementation has started.
- `Implemented`: acceptance criteria are covered and required validation passes.
- `Deprecated`: requires an explicit human decision.

## Change type

New feature

## Related feature

- [Saved Connections](saved-connections.md)
- [Application Shell](application-shell.md)

## Objective

Let users run manually entered SQL against the currently selected PostgreSQL connection so they can inspect database results beyond constrained table previews.

## Actors

- Developer or database user running SQL against a selected PostgreSQL database.

## Preconditions

- The desktop app is running.
- A connection profile is selected for the current session.
- The selected connection includes a password for the current session when required by PostgreSQL.

## Main flow

1. The actor opens Raw Query from the primary navigation.
2. The system shows a SQL input area and a run action.
3. The actor enters one or more SQL statements.
4. The actor runs the SQL.
5. The system validates that a connection is selected and the query is not blank.
6. The system executes the SQL against the selected PostgreSQL connection, including read queries, mutating statements, and DDL statements.
7. The system returns result columns, rows, and command metadata when available.
8. The system displays returned rows in a result table when a statement returns rows.
9. The system displays 50 returned rows by default for each result set.
10. The system displays command feedback when a statement does not return rows.

## Failure cases

- No selected connection: the system tells the actor to connect a profile before running a raw query.
- Blank query: the system rejects the action with a user-visible message and does not execute SQL.
- Query failure: the system clears stale raw query results and shows the database error.
- Empty result set: the system shows the query completed state and no rows when PostgreSQL returns no rows.

## Acceptance criteria

### AC-001

Given a selected connection and a non-blank SQL query  
When the actor runs Raw Query  
Then the system executes the query against the selected connection  
And shows returned columns and rows when PostgreSQL returns rows

### AC-002

Given a selected connection and a non-blank SQL command that does not return rows  
When the actor runs Raw Query  
Then the system executes the command against the selected connection  
And shows command completion feedback

### AC-003

Given no connection is selected  
When the actor attempts to run Raw Query  
Then the system rejects the action with a user-visible message  
And no database query is executed

### AC-004

Given the SQL input is blank or whitespace only  
When the actor attempts to run Raw Query  
Then the system rejects the action with a user-visible message  
And no database query is executed

### AC-005

Given PostgreSQL rejects the submitted SQL  
When Raw Query receives the failure  
Then the system clears stale raw query results  
And shows the database error

### AC-006

Given the actor enters multiple SQL statements  
When the actor runs Raw Query  
Then the system submits the statements for execution against the selected connection  
And shows result rows or command feedback returned by PostgreSQL

### AC-007

Given a statement returns more than 50 rows  
When Raw Query displays the result set  
Then the system displays 50 rows by default

## Examples

- Running `select * from public.users limit 50` displays returned rows and columns from `public.users`.
- Running `update public.users set active = true where id = 1` displays command completion feedback.
- Running `create table public.query_test (id integer); select * from public.query_test;` submits multiple statements from one Raw Query run.
- Running a valid command that does not return rows displays command completion feedback instead of an empty table pretending rows were returned.
- Running Raw Query without an active connection prompts the user to select a connection first.

## Out of scope

- Persisting query history.
- Saving named queries.
- Exporting result sets.
- Displaying query plans.
- Streaming large result sets.
- Selecting or changing E2E tooling.

## Resolved decisions

Record clarification answers and implementation-time decisions here. Keep history; do not delete prior entries.

### Pre-Ready clarifications

- Raw Query allows any SQL statement, including read queries, mutating statements, and DDL statements.
- Raw Query allows multiple SQL statements in one run.
- Raw Query displays 50 returned rows by default for result sets.

### Business ambiguity

Decisions made when a requirement was unclear during implementation. Use this heading so later readers can see what was decided mid-build.

- None yet.

## Open questions

Keep every question in this list. Prefix each item with `unresolved:` or `fulfilled:`. Do not delete fulfilled items.

Any `unresolved:` item blocks status `Ready` and blocks implementation.

For questions discovered during implementation because requirements were unclear, prefix with `[business ambiguity]` after the status, ask the user before continuing, then mark `fulfilled:` and copy the decision under `Resolved decisions` -> `Business ambiguity`.

- fulfilled: Should Raw Query allow any SQL statement, including mutating and DDL statements, or only read-only queries? -> Include any SQL statement.
- fulfilled: Should Raw Query allow multiple SQL statements in one run? -> Yes.
- fulfilled: Should Raw Query apply a default or maximum row limit for returned result sets? -> Use a default result display of 50 rows.

## Change history

Append-only revision ledger at the end of the specification. One short line per meaningful event. Do not paste diffs/PR bodies, or full clarification answers here - those belong in normative sections and `Resolved decisions`.

Format: `- YYYY-MM-DD: <event> - <short why>`

Log when:

- the specification is created
- plan-approved scope, flow, or acceptance-criteria changes land
- status changes (`Draft`, `Ready`, `In Progress`, `Implemented`, `Deprecated`)
- a mid-implementation business-ambiguity resolution changes normative behavior

Do not log typo fixes, formatting-only edits, or fulfilled open-question bookkeeping that does not change requirements.

- 2026-07-23: Created as Draft from Raw Query feature request - define standalone SQL execution workspace.
- 2026-07-23: Updated Draft with Pre-Ready clarifications - allow any SQL, allow multiple statements, and default result display to 50 rows.
- 2026-07-23: Status changed to Ready - open questions fulfilled and acceptance criteria approved.
- 2026-07-23: Status changed to In Progress - implementation started.
- 2026-07-23: Status changed to Implemented - Raw Query workspace, IPC contract, execution service, and validation completed.
