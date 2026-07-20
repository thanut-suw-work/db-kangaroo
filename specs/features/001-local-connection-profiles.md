# Local Connection Profiles

## Status

Draft

## Objective

Allow a user to create, edit, test, save, and select a local database connection profile so browsing and query workflows have an explicit active connection.

## Actors

- Desktop app user

## Preconditions

- The application is running in the secure Electron shell.
- The preload bridge exposes the approved connection and database APIs.
- The user has network access to the target database when testing or selecting a profile.

## Main flow

1. The user opens the Connections view.
2. The user creates a new connection profile with name, host, port, database, optional username, password for the current operation, and SSL mode.
3. The system validates required fields before test, save, or connect actions.
4. The user tests the profile.
5. The system attempts to connect using the selected database connector and reports success or the database error.
6. The user saves the profile.
7. The system stores non-secret profile fields locally and returns a saved profile with generated metadata.
8. The user selects a saved profile.
9. The system marks the profile as active for the current session and unlocks dependent workspace views.

## Failure cases

- Missing required fields: the system rejects the action and identifies that profile name, host, port, and database are required.
- Connection failure: the system reports the connector error without crashing the app.
- Missing password for a saved profile: the system asks the user to edit the connection and enter the password for the current session.
- Saved profile not found during edit: the system rejects the update and leaves existing saved profiles unchanged.

## Acceptance criteria

### AC-001

Given no connection profile is selected  
When the user opens the app  
Then Explorer, Easy Query, and History are unavailable until a profile is selected

### AC-002

Given a user enters a complete valid PostgreSQL profile  
When the user tests the connection  
Then the system reports success and includes the server version when the connector returns it

### AC-003

Given a user enters a profile missing name, host, port, or database  
When the user tries to test, save, or connect  
Then the system rejects the action  
And no invalid saved connection is stored

### AC-004

Given a user saves a connection profile  
When the saved profile is listed later  
Then the password is not returned from local storage  
And the profile includes id, createdAt, and updatedAt metadata

### AC-005

Given a saved connection has no password in memory  
When the user selects it  
Then the system opens the edit flow and asks for the password before selecting it

## Examples

- Input profile: name `Local Postgres`, host `localhost`, port `5432`, database `postgres`, SSL mode `prefer`.
- Stored profile: same non-secret connection details plus generated id and timestamps, with password blank.
- Active session profile: saved profile plus the password entered for the current session.

## Out of scope

- Secret storage integration.
- Deleting saved connections.
- Importing or exporting connection profiles.
- Non-PostgreSQL profile fields until the connector model is approved.

## Open questions

- Should passwords eventually be stored in the operating-system keychain?
- Should connection profile validation treat port as a numeric field in the shared schema?
- What profile fields are required for the next database connector after PostgreSQL?
