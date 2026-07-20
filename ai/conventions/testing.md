# Testing

## Frameworks

- Unit: Vitest + Testing Library + jsdom (`tests/unit/`)
- E2E: Playwright (`tests/e2e/`)

## Unit tests

- Test service logic and contract schemas in isolation.
- All Zod schemas in `src/shared/contracts/` must have parse tests for valid and invalid inputs.
- Sanitize-log helpers must have unit tests.
- Do not mock IPC or Electron in unit tests — test the service/schema logic directly.

## E2E tests

- Playwright smoke tests cover app launch and critical renderer paths.
- Keep e2e tests minimal — they are slow. Unit-test business logic instead.

## Minimum requirements

- New IPC channels: unit test validating schema round-trip.
- New services: unit test for core happy path and at least one error path.
- New Zod schemas: parse test for valid payload, parse test for invalid payload.

## Running

```bash
npm test            # unit (vitest run)
npm run test:e2e    # e2e (playwright)
```
