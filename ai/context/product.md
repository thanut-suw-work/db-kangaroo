# Product Context

## Name

Kangaroo DB

## Business problem

Developers and data professionals need a fast, local-first desktop tool to browse and query databases without routing credentials through a hosted service.

## Primary users

- Developers connecting to local or remote databases during development
- Data professionals who need a lightweight native alternative to hosted database GUIs

## Current capabilities

- Secure Electron desktop shell (CSP, context isolation, no nodeIntegration in renderer)
- React UI with sidebar navigation and workspace panels
- Typed IPC bridge exposed as `window.dbBrowser`
- Explicit IPC allowlist — channels validated at registration and at invocation
- PostgreSQL: connect, browse schemas/tables/columns, run easy queries
- Saved connections stored locally in user data directory

## Planned capabilities

- Support for additional database engines (SQLite local file, MySQL, and others)
- Full SQL editor with Monaco
- Query history
- Export results

## Non-goals

- Cloud sync or hosted account model
- Multi-user or collaboration features
- Schema migration or DDL tooling (read-first focus)
- Bundled or managed database servers

## Feature-specification location

`specs/features/` — see `ai/templates/feature.md` for the authoring template.
