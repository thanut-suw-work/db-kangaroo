# Coding Agent Instructions

## Required reading

Before making changes, read:

1. `README.md`
2. `ai/context/product.md`
3. `ai/architecture/overview.md`
4. Relevant files under `ai/conventions/`
5. The relevant feature specification under `specs/features/`

## Source-of-truth priority

When instructions conflict, use this order:

1. Approved feature specification and acceptance criteria
2. Confirmed business context and rules
3. Public contracts and schemas
4. Approved architecture decisions
5. Repository conventions
6. Existing implementation and tests

Existing code is evidence, not automatically the source of truth.

## Required workflow

Before implementation:

1. Identify the relevant specification and acceptance criteria.
2. Identify affected modules, contracts, and data.
3. State assumptions and unresolved business questions.
4. Plan tests that map to acceptance criteria.

During implementation:

1. Make the smallest valid change.
2. Follow the documented architecture and conventions.
3. Avoid unrelated refactoring.
4. Do not silently change public contracts.

Before completion:

1. Run `make validate`.
2. Confirm acceptance criteria are covered.
3. Summarize behavior, files changed, tests, assumptions, and validation results.

## File ownership and edit policy

### AI-managed

The agent may update when required by an approved task:

- `src/**`
- `tests/**`
- `scripts/**`
- `Makefile`
- non-secret example configuration

### Human-owned

Do not modify unless explicitly requested:

- `AGENTS.md`
- `ai/context/**`
- `ai/conventions/**`
- product scope and business intent

### Approval-required

Propose changes, but do not apply without explicit approval:

- `ai/architecture/**`
- `specs/features/**`
- public API and event contracts
- database schemas and migrations
- dependency versions
- CI and security configuration

### Prohibited

Never:

- add secrets or credentials
- weaken or disable tests, linting, type checks, security checks, or CI
- change acceptance criteria merely to justify an implementation
- modify unrelated files
- update these instructions without explicit permission

> Change implementation to satisfy the specification. Never change the specification merely to justify the implementation.
