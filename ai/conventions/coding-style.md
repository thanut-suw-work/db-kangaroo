# Coding Style

## TypeScript

- `strict: true` — no `any` (`@typescript-eslint/no-explicit-any: error`).
- Use `type` imports for type-only symbols (`@typescript-eslint/consistent-type-imports: error`).
- Target ES2022. Module resolution: Bundler.
- No `allowJs` — TypeScript only.

## Formatting

Prettier with project config (`.prettierrc.json`):

- `printWidth: 100`
- `semi: true`
- `trailingComma: "all"`

## React

- Function components only.
- `react-hooks` plugin enforced.
- `react-refresh/only-export-components` warning active.

## Zod

- Define schemas first; derive types with `z.infer<typeof Schema>`.
- Parse at system boundaries (IPC entry/exit). Do not call `.parse()` inside pure business logic.
- Use `.parse()` (throws) not `.safeParse()` at IPC boundaries — let errors surface to the handler.

## Classes vs functions

- Main-process services: classes (matches existing `AppService`, `DbService`, `ConnectionStoreService`).
- Renderer utilities and hooks: plain functions.

## Error handling

- IPC handlers let Zod parse errors propagate — renderer receives serialized error.
- Do not swallow errors silently. Do not log raw connection configs.
- Use `logger.error()` in main process for unexpected failures.
