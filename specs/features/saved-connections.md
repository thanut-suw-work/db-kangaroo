# Saved Connections

## Status

Implemented

Status lifecycle: `Draft -> Ready -> In Progress -> Implemented`

## Change type

New feature

## Related feature

- None.

## Objective

Let users create, edit, list, test, and select local PostgreSQL connection profiles so they can unlock database browsing workflows for the current app session.

## Actors

- Developer or database user managing local PostgreSQL connection profiles.

## Preconditions

- The desktop app is running.
- The typed preload bridge is available.

## Main flow

1. The actor opens the Connections workspace.
2. The system lists saved connection profiles ordered by most recently updated.
3. The actor opens the new connection form or edits an existing profile.
4. The actor enters profile name, host, port, database, username, password, and SSL mode.
5. The actor may test the connection before saving.
6. The actor saves the profile.
7. The system persists non-password connection details locally.
8. The actor may select a saved profile for the current session when a password is available.
9. The system marks the profile as selected and enables connection-dependent workspaces.

## Failure cases

- Missing required profile fields: the system warns the actor before testing or connecting.
- Connection test failure: the system shows the database error and keeps the form open.
- Saved profile without password: the system asks the actor to edit the connection and enter the password before selecting it.
- Missing saved profile during update: the system rejects the update as "Connection not found."
- Connection list load failure: the system shows the load error in the Connections workspace.

## Acceptance criteria

### AC-001

Given no profiles are saved  
When the actor opens Connections  
Then the system shows an empty state  
And offers a New connection action

### AC-002

Given the actor enters required profile fields  
When the actor saves the connection  
Then the system stores the profile locally  
And the saved profile appears in the Connections workspace

### AC-003

Given an existing saved profile  
When the actor edits and saves the profile  
Then the system updates the saved profile  
And preserves the original creation timestamp

### AC-004

Given complete connection details  
When the actor tests the connection  
Then the system attempts to connect to PostgreSQL  
And shows success with the server version when available

### AC-005

Given a saved profile has no password in persisted storage  
When the actor selects it  
Then the system opens the edit form  
And asks for the password before selection

## Examples

- A user creates `Local Postgres` for `localhost:5432/postgres` with SSL mode `prefer`; the saved card appears in Connections without persisting the password.
- A user fills host and database but omits the profile name; testing or connecting prompts the user to complete required fields.

## Out of scope

- Deleting connection profiles.
- Persisting passwords or integrating with a secure credential store.
- Cloud database discovery.
- Automatic connection retries.

## Resolved decisions

Record clarification answers and implementation-time decisions here. Keep history; do not delete prior entries.

### Pre-Ready clarifications

- Baseline specification was created directly as Implemented from existing shipped behavior during repository adoption.

### Business ambiguity

- None yet.

## Open questions

Keep every question in this list. Prefix each item with `unresolved:` or `fulfilled:`. Do not delete fulfilled items.

Any `unresolved:` item blocks status `Ready` and blocks implementation.

- fulfilled: Should password persistence be included in the baseline scope? -> No. Existing behavior keeps saved connection passwords blank and uses the entered password only for the current session.

## Change history

- 2026-07-23: Created as Implemented from existing behavior — baseline adoption pass.
