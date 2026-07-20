# Database Connector Model

## Status

Draft

## Objective

Define the product direction for supporting multiple database connectors while keeping PostgreSQL as the first concrete implementation.

## Actors

- Desktop app user
- Developer adding a database connector

## Preconditions

- PostgreSQL remains the first supported connector.
- Existing connection, metadata, and easy-query workflows continue to work for PostgreSQL.
- Connector additions use explicit shared contracts rather than renderer-specific branching.

## Main flow

1. The product identifies a new target database.
2. The team defines the connector-specific profile fields and validation requirements.
3. The team maps the connector to the shared operations required by current workflows.
4. The implementation exposes the connector through the same safe preload and IPC boundary.
5. The user selects the connector type when creating a connection profile.
6. The app runs supported workflows through the selected connector.
7. Unsupported operations are disabled or reported clearly instead of failing silently.

## Failure cases

- Connector does not support a required workflow: the system marks the workflow unavailable for that connection.
- Connector-specific validation fails: the system rejects the profile without storing invalid state.
- Connector error contains sensitive data: the system sanitizes logs and avoids exposing secrets.
- Connector requires a schema concept that does not map to PostgreSQL-style schemas: the connector supplies a documented normalized structure.

## Acceptance criteria

### AC-001

Given PostgreSQL is the only implemented connector  
When a user creates a connection  
Then PostgreSQL behavior remains unchanged

### AC-002

Given a future connector is added  
When it is exposed to the renderer  
Then the renderer uses a shared connector contract rather than direct database-driver APIs

### AC-003

Given a connector does not support Easy Query  
When the user selects that connection  
Then Easy Query is disabled or explains that the operation is unsupported

### AC-004

Given a connector operation fails  
When the system logs the failure  
Then credentials and secret connection fields are not written to logs

## Examples

- Initial connector: PostgreSQL.
- Future candidate connectors: MySQL, SQLite, SQL Server, or another team-approved database.
- Shared operations: test connection, list metadata, run bounded table preview.

## Out of scope

- Implementing non-PostgreSQL connectors in this feature document.
- Migrating existing saved profiles before a connector type migration is specified.
- Cloud-hosted connector broker services.
- Cross-database SQL compatibility guarantees.

## Open questions

- Which database connector should follow PostgreSQL?
- Should saved profiles include an explicit `connectorType` before the second connector ships?
- What is the minimum shared metadata model across PostgreSQL, SQLite, MySQL, and other planned connectors?
- Should connector capabilities be represented as static metadata or discovered at runtime?
