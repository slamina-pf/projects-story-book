# projects-story-book

Design-system component library for the store-online project: React + TypeScript components, documented and previewed in Storybook, built as a publishable package.

## Setup

```
npm install
```

## Scripts

- `npm run storybook` — start Storybook dev server on http://localhost:6006
- `npm run build-storybook` — build a static Storybook site to `storybook-static/`
- `npm run build` — type-check and build the library to `dist/` (JS + `.d.ts`)
- `npm run dev` — run the Vite dev harness (`src/App.tsx`)
- `npm test` — all tests in headless Chromium (components, docs, and every story with accessibility checks); needs `npx playwright install chromium` once
- `npm run lint` / `npm run typecheck` — oxlint / TypeScript
- `npm run tokens` — regenerate the token CSS in `src/styles/` from `src/tokens/*.ts`
- `npm run ci` — everything CI runs, in order (run it before pushing)

Live Storybook: https://slamina-pf.github.io/projects-story-book/

## Structure

- `src/components/` — library components, one folder per component (e.g. `Button/Button.tsx` + `Button.stories.tsx`)
- `src/index.ts` — the package's public API (barrel export)
- `.storybook/` — Storybook configuration

## Consuming this package

Published to GitHub Packages as `@slamina-pf/projects-story-book`. Consumers need a `.npmrc` with:

```
@slamina-pf:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

(`NODE_AUTH_TOKEN` is a GitHub PAT with `read:packages`.) Then:

```
npm install @slamina-pf/projects-story-book
```

```ts
import { Button } from '@slamina-pf/projects-story-book';
import '@slamina-pf/projects-story-book/styles.css';
```

## CI/CD

GitHub Actions workflows in `.github/workflows/`:

| Workflow | When | What |
|---|---|---|
| **CI** (`ci.yml`) | every pull request and push to `main` | lint, type-check, token CSS up to date, all tests in Chromium (accessibility violations fail), library build, published types resolve, Storybook build. Failure screenshots are uploaded as an artifact. |
| **Publish package** (`publish.yml`) | pushing a `v*` tag | runs CI, checks the tag matches `package.json`, publishes to GitHub Packages, creates a GitHub Release with generated notes |
| **Deploy Storybook** (`pages.yml`) | push to `main` (or manually) | builds Storybook and deploys it to GitHub Pages |
| **CodeQL** (`codeql.yml`) | pull requests, pushes to `main`, weekly | security scanning |

Dependabot (`.github/dependabot.yml`) opens grouped dependency PRs weekly (npm) and monthly (Actions); CI checks each one.

One-time repository settings: **Settings → Pages → Source: GitHub Actions**, and (recommended) protect `main` with the **CI** check required.

## Releasing a new version

Publishing is what makes changes visible to consumers — installing a package always pins to whatever was last published, never local uncommitted work. To release, from an up-to-date `main`:

```
npm version patch   # or minor / major — bumps package.json and creates the vX.Y.Z tag
git push --follow-tags
```

Pushing the tag triggers **Publish package**: the full CI runs first, then the package is published and a GitHub Release with notes is created. A failing check, or a tag that doesn't match `package.json`, stops the release.
