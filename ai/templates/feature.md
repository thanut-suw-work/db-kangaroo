# Feature Name

## Status

Draft

Status lifecycle: `Draft -> Ready -> In Progress -> Implemented`

- `Draft`: incomplete, unapproved, or has unresolved open questions; implementation is blocked.
- `Ready`: all open questions are `fulfilled`, acceptance criteria are testable, and the user has approved the specification.
- `In Progress`: implementation has started.
- `Implemented`: acceptance criteria are covered and required validation passes.
- `Deprecated`: requires an explicit human decision.

## Change type

New feature | Enhancement

## Related feature

- None, or link to the existing feature specification being enhanced.
- Optional: ticket, card, or request identifier that motivated this specification (intent signal only; this file remains the behavioral source of truth).

## Objective

Describe the business outcome.

## Actors

- Primary actor

## Preconditions

- Required condition

## Main flow

1. The actor performs an action.
2. The system validates the request.
3. The system applies business rules.
4. The system stores or returns the result.

## Failure cases

- Invalid input:
- Unauthorized actor:
- Business-rule violation:

## Acceptance criteria

### AC-001

Given a valid condition  
When the action is performed  
Then the expected business result occurs

### AC-002

Given an invalid condition  
When the action is performed  
Then the request is rejected  
And no invalid state is stored

## Examples

Add concrete inputs, existing state, expected outputs, and side effects.

## Out of scope

- Explicitly excluded behavior

## Resolved decisions

Record clarification answers and implementation-time decisions here. Keep history; do not delete prior entries.

### Pre-Ready clarifications

- None yet.

### Business ambiguity

Decisions made when a requirement was unclear during implementation. Use this heading so later readers can see what was decided mid-build.

- None yet.

## Open questions

Keep every question in this list. Prefix each item with `unresolved:` or `fulfilled:`. Do not delete fulfilled items.

Any `unresolved:` item blocks status `Ready` and blocks implementation.

For questions discovered during implementation because requirements were unclear, prefix with `[business ambiguity]` after the status, ask the user before continuing, then mark `fulfilled:` and copy the decision under `Resolved decisions` → `Business ambiguity`.

- unresolved: Question that must be answered before this feature can be marked `Ready`.
- fulfilled: Example answered question? → Concise answer. See Resolved decisions.

## Change history

Append-only revision ledger at the end of the specification. One short line per meaningful event. Do not paste diffs, PR bodies, or full clarification answers here — those belong in normative sections and `Resolved decisions`.

Format: `- YYYY-MM-DD: <event> — <short why>`

Log when:

- the specification is created
- plan-approved scope, flow, or acceptance-criteria changes land
- status changes (`Draft`, `Ready`, `In Progress`, `Implemented`, `Deprecated`)
- a mid-implementation business-ambiguity resolution changes normative behavior

Do not log typo fixes, formatting-only edits, or fulfilled open-question bookkeeping that does not change requirements.

- YYYY-MM-DD: Created as Draft from <ticket, card, or intent summary>
