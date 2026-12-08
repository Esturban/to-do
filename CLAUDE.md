# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A client-only to-do app (React 19 + TypeScript + Vite) deployed as a static site to Vercel or Netlify. There is no backend: state lives in `localStorage`. Node 22 (`.nvmrc`), npm.

## Commands

```bash
npm run dev            # Vite dev server
npm run build          # tsc -b, then vite build into dist/
npm run preview        # serve dist/ locally (what Vercel/Netlify will serve)
npm run check          # format:check + lint + typecheck + test, same as CI (minus build)
npm run lint           # oxlint, warnings fail
npm run format         # prettier --write .
npm test               # vitest run (jsdom)
npm run test:watch
npm run test:coverage

# single file / single test
npx vitest run src/features/todos/todoReducer.test.ts
npx vitest run -t "adds a trimmed todo"
```

## Architecture

Code is grouped by feature under `src/features/<feature>/`. The to-do feature is layered so that logic stays testable without React:

- `types.ts`: the `Todo` model, `Filter`, and the `TodoAction` union.
- `todoReducer.ts`: **pure** state transitions plus `filterTodos`. Non-deterministic values (ids from `crypto.randomUUID()`, `Date.now()`) are created by the caller and passed in the action, so the reducer stays deterministic.
- `storage.ts`: `localStorage` load/save under the versioned key `todos:v1`. `loadTodos` validates every entry and falls back to `[]` on bad data; `saveTodos` swallows quota/private-mode errors. If the `Todo` shape changes, bump the key and migrate in `loadTodos`.
- `useTodos.ts`: the only place React state meets the above: `useReducer` initialised from storage, an effect that persists on every change, and memoised `visible`/`activeCount`.
- `components/`: presentational components that receive callbacks; `TodoApp` is the container wiring `useTodos` to them.

Tests sit next to the code (`*.test.ts(x)`). Unit-test the reducer and storage directly; test components through `@testing-library/react` + `user-event`, querying by accessible label/role (components set `aria-label`s for this). `src/test/setup.ts` registers jest-dom matchers and clears `localStorage` after each test. Import `describe`/`it`/`expect` from `vitest` explicitly (globals are off).

TypeScript is strict-ish with `verbatimModuleSyntax` and `allowImportingTsExtensions`: use `import type` for types and include the `.ts`/`.tsx` extension in relative imports.

## Git workflow

- Conventional Commits are enforced by commitlint (`.husky/commit-msg`) locally and in CI on PRs: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`, `ci:` etc., optional scope, e.g. `feat(todos): add due dates`.
- `pre-commit` runs lint-staged (oxlint + prettier on staged files); `pre-push` runs typecheck + tests. Don't bypass with `--no-verify`; fix the failure.
- Work on a branch and open a PR into `main`; CI (`.github/workflows/ci.yml`) must pass: commitlint, format check, lint, typecheck, tests with coverage, build.

## Deployment

Static output in `dist/`. `vercel.json` and `netlify.toml` both set the build command, output dir, an SPA fallback to `index.html`, and immutable caching for hashed `/assets/*`. Keep the two in sync when changing build or routing behaviour. Anything secret must not be used client-side: only `VITE_*` env vars are exposed to the bundle, and they are public.
