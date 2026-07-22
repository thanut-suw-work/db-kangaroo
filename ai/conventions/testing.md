# Testing

## Status

Detected from the existing repository; pending team confirmation.

## Unit and integration

- Map acceptance criteria to tests.
- Cover successful behavior, expected failures, permissions, and important boundaries.
- Add a regression test for every bug fix.
- Keep tests deterministic and independent.
- Prefer externally visible behavior over private implementation details.
- Do not remove, skip, or weaken tests merely to make validation pass.
- Use unit, component, contract, and integration tests as the default proof for feature work.

## End-to-end (only when explicitly requested)

Do not create or update E2E tests unless the human explicitly requests E2E for the current task. A previous E2E request does not authorize E2E on later work.

When the human requests E2E for the current task, follow this section.

### Approved setup

- Framework: Not selected
- Command: Not configured

If framework or command is unconfigured when E2E is requested, stop and ask the human to approve them. Do not install, configure, select, or replace E2E tooling autonomously.

### Scope and style

- Keep E2E coverage small and journey-focused; one scenario may cover multiple related acceptance criteria.
- Prefer lower-level tests for isolated logic, edge cases, and failure conditions.
- Typical E2E coverage may include authentication journeys, critical create/update/destructive workflows, cross-page or cross-service journeys, and release-critical integrations that cannot be validated adequately at a lower level.
- Do not duplicate every unit or integration scenario as E2E coverage.
- Map each E2E scenario to one or more explicit acceptance criteria.
- Use stable accessibility or test identifiers; avoid selectors tied to layout or styling.
- Use controlled test data and isolate tests from one another.
- Avoid arbitrary sleeps; wait on observable application state.
- Clean up created data or use disposable environments.
- Never use production credentials, production data, or unapproved production services.
- Capture useful failure evidence such as traces, screenshots, logs, or videos when supported.
- Do not skip, weaken, or quarantine a failing E2E test without explicit human approval and a documented reason.

This testing convention is human-owned. Do not edit it during normal feature implementation unless the human explicitly asks to update the convention.

## Validation

Run:

```bash
make validate
```
