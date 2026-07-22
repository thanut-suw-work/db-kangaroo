# Error Handling

## Status

Detected from the existing repository; pending team confirmation.

## Rules

- Distinguish business errors from technical failures.
- Preserve the original cause when wrapping errors.
- Return stable public error codes where contracts require them.
- Do not expose secrets, credentials, stack traces, or sensitive records.
- Log enough context for diagnosis without duplicating sensitive payloads.
- Do not silently ignore failures.
