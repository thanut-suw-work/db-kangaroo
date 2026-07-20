# Easy Query Preview

## Status

Draft

## Objective

Let a user preview rows from a selected table through a bounded, generated query without writing SQL by hand.

## Actors

- Desktop app user

## Preconditions

- A connection profile is selected for the current session.
- Explorer has loaded at least one table for the active connection.
- The selected connector supports a bounded table preview operation.

## Main flow

1. The user opens Easy Query directly or from a table in Explorer.
2. The system shows the selected table and a row limit.
3. The user changes the table or limit if needed.
4. The system displays the generated SQL preview.
5. The user runs the preview.
6. The connector executes a bounded read-only query.
7. The system displays returned columns and rows.
8. The user pages through the in-memory result set.

## Failure cases

- No active connection: the system blocks execution and asks the user to connect a profile.
- No table selected: the system blocks execution and asks the user to choose a table.
- Invalid row limit: the system clamps or rejects values outside the allowed range.
- Query failure: the system shows the connector error and clears failed results.

## Acceptance criteria

### AC-001

Given a selected connection and table  
When the user opens Easy Query  
Then the SQL preview shows a read-only table preview for that table

### AC-002

Given the user enters a limit below 1 or above 500  
When the value is applied  
Then the effective limit remains between 1 and 500

### AC-003

Given the connector returns rows  
When the query completes  
Then the system displays column headers and row values in a tabular result view

### AC-004

Given the connector returns zero rows  
When the query completes  
Then the system reports that no rows were returned

### AC-005

Given a value is null  
When the result table renders it  
Then the cell displays `NULL`

### AC-006

Given a query fails  
When the failure is returned  
Then the system shows the error  
And removes failed result data from the visible result set

## Examples

- Selected table: `public.customers`.
- Limit: `100`.
- Generated preview: `select * from "public"."customers" limit 100`.
- Page size choices: `10`, `25`, `50`, and `100` rows.

## Out of scope

- Arbitrary SQL editing.
- Mutating statements.
- Persisted query history.
- Server-side pagination.
- Exporting query results.

## Open questions

- Should Easy Query support column selection and filters before arbitrary SQL editing exists?
- Should connector implementations return a normalized SQL preview string or connector-specific display text?
- Should result values preserve type metadata for formatting beyond string display?
