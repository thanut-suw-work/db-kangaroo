# Application Shell

## Status

Implemented

Status lifecycle: `Draft -> Ready -> In Progress -> Implemented`

## Change type

New feature

## Related feature

- None.

## Objective

Provide a secure desktop application shell that lets users open the Local PostgreSQL Browser, see the current workspace, navigate between database workflows, and confirm that the renderer-to-main bridge is available without exposing Node globals to the renderer.

## Actors

- Developer or database user opening the desktop app.

## Preconditions

- The app is installed or started through the project runtime.

## Main flow

1. The actor starts the desktop app.
2. The system opens an Electron window with the Local PostgreSQL Browser shell.
3. The system shows the primary workspace navigation: Connections, Explorer, Easy Query, Raw Query, and History.
4. The system starts on the Connections workspace.
5. The system shows the secure renderer status, including preload bridge availability and blocked Node globals.
6. The system calls the app health contract and shows the health status and version when available.

## Failure cases

- Missing preload bridge: the shell reports the preload bridge as missing.
- Health check pending or unavailable: the shell keeps the health status in a checking state until a response is available.
- No active connection: Explorer, Easy Query, Raw Query, and History remain unavailable until a connection is selected.

## Acceptance criteria

### AC-001

Given the actor starts the desktop app  
When the first window renders  
Then the Connections workspace is visible  
And the primary navigation is visible

### AC-002

Given no connection is selected  
When the shell renders  
Then Explorer, Easy Query, Raw Query, and History are disabled

### AC-003

Given the typed preload bridge is available  
When the shell renders its security status  
Then the shell reports the preload bridge as available  
And Node globals are reported as blocked when they are not visible to the renderer

### AC-004

Given the app health contract returns successfully  
When the header receives the response  
Then the shell shows the app status and version

## Examples

- Starting the app shows the Connections heading, the Local PostgreSQL Browser brand, and a health indicator such as `ok · v0.1.0`.
- With no selected connection, Explorer, Easy Query, Raw Query, and History are visible in navigation but disabled.

## Out of scope

- Connecting to PostgreSQL databases.
- Running queries.
- Persisting query history.
- Selecting or changing E2E tooling.

## Resolved decisions

Record clarification answers and implementation-time decisions here. Keep history; do not delete prior entries.

### Pre-Ready clarifications

- Baseline specification was created directly as Implemented from existing shipped behavior during repository adoption.

### Business ambiguity

- None yet.

## Open questions

Keep every question in this list. Prefix each item with `unresolved:` or `fulfilled:`. Do not delete fulfilled items.

Any `unresolved:` item blocks status `Ready` and blocks implementation.

- fulfilled: Should this baseline include future PostgreSQL browsing behavior? -> No. It documents only existing shipped shell behavior.
- fulfilled: Should Raw Query be represented as a primary workspace? -> Yes. The approved Raw Query plan adds it as a new primary navigation item.

## Change history

- 2026-07-23: Created as Implemented from existing behavior — baseline adoption pass.
- 2026-07-23: Status changed to Draft — planned Raw Query navigation update is not implemented yet.
- 2026-07-23: Updated shell navigation scope — add Raw Query as a connection-dependent primary workspace.
- 2026-07-23: Status changed to Ready — Raw Query navigation update approved for implementation.
- 2026-07-23: Status changed to In Progress — implementation started.
- 2026-07-23: Status changed to Implemented — Raw Query navigation update completed and validation passed.
