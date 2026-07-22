# Coding Agent Instructions

## Required reading

Before making changes, read:

1. `README.md` when it exists and is relevant
2. `ai/context/product.md`
3. `ai/architecture/overview.md`
4. Relevant files under `ai/conventions/`
5. The relevant approved feature specification under `specs/features/`

## Canonical locations

- Feature authoring template: `ai/templates/feature.md`
- Actual approved feature specifications: `specs/features/`

The template defines structure only. It is not the source of truth for implemented behavior. The approved feature specification is the behavioral source of truth.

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

### Task intake and specification planning

When the user asks for behavior-changing work (ticket, card, issue, or free-text intent), do this before the readiness gate and before editing implementation files:

1. Restate the intent and a short out-of-scope guess.
2. Survey `specs/features/`.
3. Propose a plan (do not write specifications yet):
   - **update** — existing specification paths and why they match
   - **create** — proposed new specification names from `ai/templates/feature.md` when no relevant business specification exists, or when the work is independently deliverable / materially changes scope
   - **untouched** — existing specifications intentionally left alone and why
   - **no specification change** — only when the work preserves externally observable behavior
4. Stop and obtain explicit approval of that plan.
5. After plan approval, create or update only the approved specifications and set each affected specification status to `Draft`. Append a `Change history` line for creation or each plan-approved requirement change.
6. Ask the user to review the Draft specifications. Resolve open questions (`fulfilled:`), record answers under `Resolved decisions`, and revise acceptance criteria as needed.
7. Obtain explicit approval to change each needed specification from `Draft` to `Ready`. Append a `Change history` line for the status change.
8. Only then enter the feature readiness gate and implementation workflow.

Rules:

- Prefer updating an existing specification over creating a new one when the work extends the same capability.
- Keep **one user-facing capability per specification** (e.g. Login, not Login+Checkout+Billing). Soft warn if a create would mix multiple capabilities; prefer split. If the human still wants one file or the work must stay combined, proceed after the warning.
- One task may map to multiple specifications; list every affected path in the plan.
- Tickets, cards, and informal requests are intent signals. The approved feature specification remains the behavioral source of truth.
- If specifications conflict, stop and ask; do not silently merge acceptance criteria.
- Pure refactoring or technical maintenance that preserves behavior skips this intake and does not require a feature-specification update.
- Plan approval authorizes Draft specification writes only. It does not authorize implementation or `Draft -> Ready`.
- Keep `## Change history` append-only: short dated lines for meaningful events only; never delete prior lines or paste diffs/PR bodies. Follow the Change history rules in `ai/templates/feature.md`.

### Feature readiness gate

Before editing implementation files for a behavior change:

1. Complete task intake and specification planning when specifications are missing, stale, or not yet approved for this work.
2. Read every relevant feature specification for the approved scope.
3. Confirm each status is `Ready`.
4. Confirm `Open questions` has no `unresolved:` items (only `fulfilled:` items, or an explicit note that none remain unresolved).
5. Confirm each specification's acceptance criteria are testable.

If a needed specification is `Draft`, missing, or has unresolved questions:

1. Stop before implementation.
2. Return to task intake and specification planning, or ask the user to resolve the questions.
3. Record each answer in the relevant specification section and under `Resolved decisions` (`Pre-Ready clarifications`, or `Business ambiguity` when discovered during implementation).
4. Mark each answered item in `Open questions` as `fulfilled:` and append `→` plus the answer summary. Do not delete fulfilled items.
5. Show the updated specification and ask the user to approve changing its status to `Ready`.

Do not guess unresolved business behavior.

### Behavior-changing enhancements

Any change to externally observable behavior must use **Task intake and specification planning**, then the readiness gate, before coding. Prefer updating an existing specification; create from `ai/templates/feature.md` only when no relevant specification exists or the work is independently deliverable / materially changes scope. Pure refactoring or technical maintenance that preserves behavior does not require a specification update. `Deprecated` requires an explicit human decision and a Change history line.

### End-to-end testing

Do not create or update E2E tests by default. Only add or change E2E coverage when the human explicitly requests E2E for the current task. A previous E2E request does not authorize E2E on later work.

When E2E is explicitly requested for the current task:

1. Read `ai/conventions/testing.md` (unit/integration and E2E sections live in that file).
2. Follow the approved framework, command, and E2E rules there.
3. If framework or command is unconfigured, stop and ask the human to approve them before writing E2E tests.
4. Keep E2E small and journey-focused; do not duplicate every lower-level test.
5. Do not select, install, or replace E2E tooling autonomously.
6. Do not edit the testing convention unless the human explicitly requests a convention change.

### Before implementation

1. Identify the relevant specification and acceptance criteria.
2. Identify affected modules, contracts, and data.
3. State technical assumptions that do not change business behavior.
4. Plan unit/integration tests that map to acceptance criteria. Include E2E only when the human explicitly requested E2E for this task.

### During implementation

1. When the user asks to implement a `Ready` specification, change only its status to `In Progress` and append a `Change history` line.
2. Make the smallest valid change.
3. Follow the documented architecture and conventions.
4. Avoid unrelated refactoring.
5. Do not silently change public contracts.
6. If a new business ambiguity is discovered, stop; add `unresolved: [business ambiguity] ...` under `Open questions`; ask the user; record the decision under `Resolved decisions` → `Business ambiguity`; mark the item `fulfilled: [business ambiguity] ... → answer`; if normative behavior changed, append a `Change history` line; then continue.

### Before completion

1. Run the repository's approved validation command (`make validate` when that target exists).
2. Confirm every acceptance criterion is covered.
3. If validation passes, change only the feature status from `In Progress` to `Implemented` and append a `Change history` line.
4. If validation fails, keep the status as `In Progress`.
5. Summarize behavior, files changed, tests, assumptions, specification decisions, and validation results.

A request to implement a `Ready` feature authorizes status-only lifecycle updates. It does not authorize changing business intent or acceptance criteria.

## File ownership and edit policy

### AI-managed

The agent may update when required by an approved task:

- This repository's established implementation and test trees (for example `src/**`, `tests/**`, `cmd/**`, `apps/**`, or other existing roots — do not invent a new layout)
- `scripts/**`
- `Makefile` when present
- non-secret example configuration

### Human-owned

Do not modify unless explicitly requested:

- `AGENTS.md`
- `ai/context/**`
- `ai/conventions/**`
- `ai/templates/**`
- product scope and business intent

### Approval-required

Propose changes, but do not apply without explicit approval:

- `ai/architecture/**`
- `specs/features/**`, except plan-approved Draft creates/updates, recording an explicit user clarification, approved `Draft -> Ready` after review, and status-only lifecycle transitions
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
