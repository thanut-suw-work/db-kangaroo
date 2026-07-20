# Git

## Commits

Conventional Commits format:

```
<type>(<scope>): <short summary>

[optional body — why, not what]
```

Types: `feat`, `fix`, `refactor`, `test`, `chore`, `docs`

Scope examples: `ipc`, `db-service`, `renderer`, `contracts`, `preload`

## Branches

`<type>/<short-description>` — e.g. `feat/sqlite-driver`, `fix/ipc-validation-error`

## Pull requests

- One feature or fix per PR.
- All validation must pass: `npm run typecheck && npm run lint && npm test && npm run test:e2e`.
- Approval required for changes to `src/shared/contracts/app.ts`, `package.json`, or `ai/architecture/`.
