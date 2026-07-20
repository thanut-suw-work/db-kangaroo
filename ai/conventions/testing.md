# Testing

## Status

Detected from the existing repository; pending team confirmation.

## Rules

- Map acceptance criteria to tests.
- Cover successful behavior, expected failures, permissions, and important boundaries.
- Add a regression test for every bug fix.
- Keep tests deterministic and independent.
- Prefer externally visible behavior over private implementation details.
- Do not remove, skip, or weaken tests merely to make validation pass.

## Validation

Run:

```bash
make validate
```
