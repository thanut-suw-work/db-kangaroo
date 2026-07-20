# Error Handling

## IPC boundary

- Validate all inbound IPC arguments with `ZodSchema.parse()` — throws `ZodError` on bad input.
- Validate all outbound IPC results with `ZodSchema.parse()` — catches malformed service returns.
- Do not catch Zod errors inside handlers; let them propagate as serialized errors to the renderer.

## Services (main process)

- Use `try / finally` for DB clients — always call `client.end()` in `finally`.
- Do not catch and re-throw without adding context.
- Log unexpected errors with `logger.error()` before re-throwing.

## Credential safety

- Never pass `DbConnectionConfig` directly to `logger` calls.
- Use `sanitizeLogData` (already applied by `logger.info/warn/error`) — it redacts `password`, `encryptedPassword`, `connectionString`, `sslClientKey`.

## Renderer

- Wrap top-level render tree in `ErrorBoundary`.
- React Query surfaces IPC errors via `query.error` — display user-facing messages, not raw error strings.
- Do not expose internal error details (stack traces, server versions) in UI copy unless intentional (e.g. connection test result).
