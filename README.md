# To-Do

A small, fast to-do app built with React, TypeScript and Vite. Todos are saved in your browser's `localStorage`, so it runs as a fully static site.

## Getting started

Requires Node 22 (see `.nvmrc`).

```bash
npm install     # also installs the git hooks
npm run dev     # http://localhost:5173
```

| Command                 | What it does                                 |
| ----------------------- | -------------------------------------------- |
| `npm run dev`           | Start the dev server                         |
| `npm run build`         | Type-check and build to `dist/`              |
| `npm run preview`       | Serve the production build locally           |
| `npm test`              | Run the test suite once                      |
| `npm run test:watch`    | Run tests in watch mode                      |
| `npm run test:coverage` | Run tests with a coverage report             |
| `npm run lint`          | Lint with oxlint                             |
| `npm run format`        | Format everything with Prettier              |
| `npm run check`         | Format check, lint, type-check and test (CI) |

## Contributing

- Branch off `main` and open a pull request; CI must pass before merging.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/), for example `feat(todos): add due dates` or `fix: keep filter after reload`. A `commit-msg` hook checks this.
- `pre-commit` lints and formats staged files; `pre-push` runs the type-check and tests.

## Deploying

The build is a static site in `dist/`.

**Vercel:** import the repository at [vercel.com/new](https://vercel.com/new). `vercel.json` already sets the build command and output directory.

**Netlify:** choose "Add new site → Import an existing project" and pick the repository. `netlify.toml` already sets the build command, publish directory and Node version.

Both configs include an SPA fallback to `index.html` and long-lived caching for hashed assets. Every pull request gets a preview deploy on either platform once connected.
