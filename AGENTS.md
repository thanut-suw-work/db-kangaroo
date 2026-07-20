# Agent Instructions

## Project

db-kangaroo — local-first desktop database browser supporting multiple database engines.
Electron + React + TypeScript. See `ai/context/product.md` for full product context.

## Quick links

- Product context: `ai/context/product.md`
- Architecture: `ai/architecture/overview.md`
- Coding conventions: `ai/conventions/`
- Feature template: `ai/templates/feature.md`
- Feature specifications: `specs/features/`

## Validation

Run before declaring work complete:

```bash
npm run typecheck
npm run lint
npm test
npm run test:e2e
```

Or use the shorthand:

```bash
bash scripts/validate.sh
```

## File ownership

### AI-managed

- `src/**` — implementation
- `tests/**` — unit and e2e tests
- approved scripts under `scripts/`

### Human-owned

- `AGENTS.md` — this file
- `ai/context/**` — product scope and business intent
- `ai/conventions/**` — team standards
- `ai/templates/feature.md` — canonical feature authoring template

### Approval-required

- `ai/architecture/**` — architecture decisions
- `specs/features/**` — actual feature specifications
- `src/shared/contracts/app.ts` — IPC contract (public API between processes)
- `package.json`, `package-lock.json` — dependencies
- `forge.config.ts`, `vite.*.config.ts` — build configuration
- `playwright.config.ts`, `vitest.config.ts` — test configuration

### Prohibited

- Secrets, credentials, or connection strings in source
- Weakening lint, typecheck, or test commands
- Modifying acceptance criteria to justify an implementation
- Changes unrelated to the current feature specification

## Core rule

> Change implementation to satisfy the specification. Never change the specification merely to justify the implementation.

## Feature readiness gate

Before implementing any feature:

1. Read the relevant specification in `specs/features/`.
2. Confirm status is `Ready`.
3. Confirm `Open questions` is empty or says `None`.
4. Confirm acceptance criteria are testable.
5. If any check fails — stop, ask the user.

Do not guess unresolved behavior. Do not treat a user request to implement a Draft as authorization.

Status transitions allowed during implementation:
- `Ready → In Progress` when user explicitly asks to implement
- `In Progress → Implemented` only after all acceptance criteria pass and validation succeeds

## E2E testing rule

Every new workspace view (sidebar tab) must have a `test.describe` block in `tests/e2e/smoke.spec.ts` covering: tab locked without connection, tab unlocked after connecting, navigation renders primary UI elements, and key interactive controls are visible. E2e tests assert renderer state only — no real database.

Use shared launch helpers in `tests/e2e/electron-helpers.ts` (`launchElectronApp`, `getAppWindow`) — do not call `electron.launch` / `firstWindow` directly. See `ai/conventions/testing.md` → **Electron e2e infrastructure** for known launch failures and fixes.

## IPC contract rule

All new IPC channels must be added to `IpcChannelSchema` in `src/shared/contracts/app.ts`, included in `allowedIpcChannels`, validated with Zod on both sides of the bridge, and covered by at least one unit test in `tests/unit/`.
