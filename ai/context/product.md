# Product Context

## Problem

Local-first desktop database browser for PostgreSQL now, with support for several database connectors planned for future milestones.

## Primary users

- Developers and technical operators who inspect local or reachable databases from a desktop app.
- Data-oriented builders who need a safer, guided alternative to writing ad hoc SQL for simple browsing tasks.

## Initial capabilities

- Create, edit, and select local connection profiles.
- Validate a PostgreSQL connection before browsing.
- Browse user schemas, tables, and columns for a selected connection.
- Run a bounded table preview through the Easy Query workflow.
- Preserve a connector-oriented product direction so PostgreSQL is the first supported database, not the only intended database.

## Non-goals

- Full SQL editor, query history, and advanced execution workflows before the query-runner milestones.
- Multi-database connector implementation before the connector abstraction is specified.
- Storing raw database passwords in the local saved-connection database.
- Cloud synchronization, collaboration, or hosted database proxying.

## Status

Detected from the existing repository; pending team confirmation.
