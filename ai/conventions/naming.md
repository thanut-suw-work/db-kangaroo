# Naming

## Files

- Main-process services: `kebab-case.service.ts`
- IPC handlers: `kebab-case.ts` under `ipc/`
- React components: `kebab-case.tsx`
- Shared contract file: `kebab-case.ts` under `shared/contracts/`

## Symbols

- Classes: `PascalCase` (e.g. `DbService`, `ConnectionStoreService`)
- React components: `PascalCase`
- Functions and methods: `camelCase`
- Zod schemas: `PascalCaseSchema` (e.g. `DbConnectionConfigSchema`)
- Inferred types: `PascalCase` matching schema prefix (e.g. `DbConnectionConfig`)
- IPC channels: `domain:action` (e.g. `db:browse`, `connections:create`)
- Constants: `camelCase` for module-level (e.g. `allowedIpcChannels`, `secretKeys`)

## Database query locals

Internal row types in services use `snake_case` properties matching column names (e.g. `table_schema`, `column_name`). Map to `camelCase` before returning from the service method.
