# 001 — Stack, structure and quality gates

Date: 2026-12-10. Status: accepted.

## Context

Portfolio for job search (remote fullstack roles, open to freelance). Budget zero.
Format: minimal site plus project case studies (task → approach → challenges → result →
what I would do differently). Design variant A: continues the GitHub profile header.

## Decision

- **Astro, static output, GitHub Pages** at the user-site root `butcherok.github.io`.
- **All content in `src/data/site.ts`**, typed; pages only render it (idea taken from
  portfolio templates, layout is our own).
- **Pages:** home (featured case study + other work), `/work/<slug>/`, `/about/`,
  `/contact/`, `/cv.pdf`, 404. English only. No blog, no skill bars, no 3D.
- **Zero JavaScript.** Theme follows `prefers-color-scheme`; no toggle, so no script and no
  flash of the wrong theme. System font stacks, no web fonts — nothing to shift layout.
- **CSP in a meta tag:** `script-src 'none'`, `style-src 'self'` (Astro set to
  `inlineStylesheets: "never"`). `connect-src 'self'` only so Lighthouse can read `robots.txt`.
- **Case study stays anonymous in text**: tests fail if content or built pages name the
  enterprise. The screenshot and the demo URL still show it — accepted by the owner.
- **Only projects with a working demo** are listed. Your Pet was dropped: its backend is down
  and not under the owner's control.
- **Quality gates in `npm run ci`** and in CI: types, lint, format, unit tests, build,
  `dist:check`, browser e2e (9 widths × 2 themes, axe-core WCAG 2.2 AA), `npm audit`,
  Lighthouse CI. Actions are pinned by commit hash; Dependabot updates them weekly.

## Lessons carried over from the uzn-desna project

- Versions of packages and actions are taken from the registry, not from memory.
- Spaces next to flex items collapse: arrows inside inline-flex links get a margin, not `&#32;`.
- Horizontal overflow, contrast and focus are measured in a browser for every width and theme,
  not judged by eye.
- A check that never fails proves nothing: every guard was mutation-tested once (inject the
  enterprise name, an inline style, a broken link — the check must go red).
