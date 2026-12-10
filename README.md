# butcherok.github.io

Personal portfolio of Roman Shkliar — fullstack JavaScript developer, Kyiv.
Live: <https://butcherok.github.io/>

Static site on [Astro](https://astro.build), served by GitHub Pages. Zero JavaScript in the
browser, light and dark themes from the system setting, design continues the
[GitHub profile](https://github.com/Butcherok) header.

## Edit content

All text, links and projects live in one file: [`src/data/site.ts`](src/data/site.ts).
Pages only render it. The CV is `public/cv.pdf`; project screenshots are
`public/images/<name>-{light,dark}-{800,1600}.webp`.

## Commands

Node from `.nvmrc` (minimum 22.12). `ignore-scripts=true` is set in `.npmrc`.

| Command                | What it does                                                         |
| ---------------------- | -------------------------------------------------------------------- |
| `npm run dev`          | Dev server                                                           |
| `npm run build`        | Build to `dist/`                                                     |
| `npm run ci`           | Every check below, in the same order as CI                           |
| `npm run typecheck`    | `astro check` (strictest TypeScript)                                 |
| `npm run lint`         | ESLint                                                               |
| `npm run format:check` | Prettier                                                             |
| `npm run test`         | Vitest: content shape, links, anonymity of the case study            |
| `npm run dist:check`   | HTML validity, links, CSP, no scripts, image attributes, page weight |
| `npm run e2e`          | Chromium: 9 widths × 2 themes — overflow, axe-core, keyboard, 404    |

Locally `CHROME_PATH=/path/to/chrome npm run e2e` uses an installed browser; in CI Playwright
installs Chromium. CI also runs `npm audit` and Lighthouse CI (`lighthouserc.json`:
performance ≥ 0.95, accessibility, SEO = 1, CLS ≤ 0.02).

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml` (build → `dist:check` → GitHub Pages).
Pages source must be **GitHub Actions** (Settings → Pages).

Decisions: [`docs/decisions/`](docs/decisions/).
