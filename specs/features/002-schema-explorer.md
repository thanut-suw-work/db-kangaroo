# Schema Explorer

## Status

Draft

## Objective

Show the schemas, tables, views, and columns available through the selected connection so the user can inspect database structure before querying.

## Actors

- Desktop app user

## Preconditions

- A connection profile is selected for the current session.
- The selected connector can read database metadata.
- The user has permission to inspect metadata on the target database.

## Main flow

1. The user selects or refreshes the Explorer view.
2. The system requests database metadata for the active connection.
3. The connector returns user-visible schemas with tables or views and their columns.
4. The system groups tables by schema.
5. The system displays table type, column names, data types, nullability, and available actions.
6. The user can open a table in Easy Query from the explorer.

## Failure cases

- No active connection: the system prompts the user to select a connection.
- Metadata request fails: the system shows the connector error and leaves no stale structure marked as current.
- Empty database structure: the system reports that no user schemas or tables were found.
- Lost connection: the system reports the failure and lets the user retry refresh.

## Acceptance criteria

### AC-001

Given a selected connection with readable schemas  
When the Explorer loads  
Then schemas are shown in deterministic order  
And each schema contains its tables or views

### AC-002

Given a table has columns  
When the user expands that table  
Then each column shows its name, data type, and nullable or required status

### AC-003

Given the metadata query fails  
When the user refreshes Explorer  
Then the system shows an error message  
And does not display failed metadata as successfully loaded

### AC-004

Given a table is visible in Explorer  
When the user chooses Query for that table  
Then Easy Query opens with that table selected

## Examples

- Schema `public` contains table `customers`.
- Column `email` displays as type `text` and `nullable` or `required`.
- Table action `Query` opens Easy Query for `public.customers`.

## Out of scope

- Editing schemas, tables, columns, indexes, constraints, or data.
- Showing system schemas by default.
- Search, filtering, and favorites.
- Cross-database metadata normalization beyond the fields specified here.

## Open questions

- Should system schemas be available behind an explicit toggle?
- Should Explorer show indexes, constraints, routines, and row counts in later milestones?
- What metadata fields are the minimum shared contract for future connectors?
