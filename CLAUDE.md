# Repository guide for agents

## Commits
- Write every commit message in **English**, following **Conventional Commits**:
  `type(scope): subject` — types: `feat`, `fix`, `chore`, `docs`, `style`, `refactor`,
  `perf`, `test`, `build`, `ci`, `revert`. Subject in imperative mood, lower case,
  no trailing period, ≤ 72 chars.
- Author identity must be **juju35** (`juju35 <julienstephan29@gmail.com>`), never an assistant identity.
- Messages are checked by **commitlint** (Conventional Commits) via the pre-commit
  `commit-msg` hook; run `pre-commit install` once so the hook is active locally.
- **External contributions**: add the contributor as a commit **co-author** (their GitHub
  noreply address) **only** when they supplied a patch/PR or a translation — never for a
  mere idea or feature issue.
- Keep history clean and linear: small, focused commits, one logical change each.
- `main` is protected by a ruleset: **squash-merge only**, the commit message is the PR
  **title + description** (not the commit list, so the screenshots bot's commits never
  reach `main`); tags follow a `v*` ruleset.

## Before opening a PR — run the checks locally
CI mirrors these; running them first avoids round-trips:
```sh
pre-commit run -a
npx --yes jscpd@5.4.2 .
npm run check
node --test test/*.test.mjs
```

## Releasing — how it works here
**No merge publishes a release**, a `feat` or a `fix` included: a release is started by hand only, with the Release
workflow (`gh workflow run release.yml`), when the maintainer asks for it. It publishes the version of `main` if it
has no tag yet. The notes
gather the CHANGELOG sections of every version since the previous tag.
`release-notes.sh` opens them with a call for support (Buy Me a Coffee, a star): never write these in the CHANGELOG.
**Never create a tag by hand.**
`dist/` is **not** committed — the bundle is built in CI and attached to the release.

The `Version consistency` check (validate.yml) requires the **same version in every place**,
or the release fails.

## Bumping the version
This is a **DASHBOARD RESOURCE** repo (Marketplace category `plugin`, like the cards). A bump is complete only when **every** file below
carries the new version, updated together in one commit:
1. `CHANGELOG.md` → add a "## X.Y.Z - YYYY-MM-DD" section at the top (`### Features` | `Fixes` | `Performance` | `Maintenance`).
2. `package.json` → `"version": "X.Y.Z"`.
3. `package-lock.json` → run `npm install` so its version matches (CI checks it).
- Bump rule: `fix` → patch, `feat` → minor, breaking change → major.
- **Bump only when what users install changes** (shipped code, translations, assets of the
  release). CI, workflows, tests, screenshots, README, lint config, CLAUDE.md: no bump, no
  CHANGELOG entry, no version in the title (e.g. `ci: …`, `docs: …`, `test: …`, `chore: …`).
- A change that waits for the next version goes under `## Unreleased` at the top of the changelog, without a
  bump; the next bump turns that heading into its own `## X.Y.Z - YYYY-MM-DD` section.
- A bumping PR/commit title carries the version in parentheses, e.g. `feat: new option (X.Y.Z)`.

## README layout
- Header order: H1, then the badge row, then the repo's **own logo** centered under the badges —
  `<p align="center"><img src=".../images/icon.svg" width="120"></p>`.
- Keep the call for support under the logo (the Buy Me a Coffee button and a star, short): the Marketplace hides the badge row.
- **Brand logos**: right after the own logo, a centered `<p align="center">` row of the
  supported brands’ logos
  (`images/*.png|svg`), each linking to the brand site where relevant.
- Keep image `width`/`height` bounded so it doesn't render oversized (HACS/Marketplace).
- The README is consumed by the **homeassistant-projects** showcase site at build — keep its
  structure intact. Keep the **Marketplace** install section (badge/button, "Settings →
  Marketplace → Add from link", `/local/community/` resources) and the **Buy Me a Coffee**
  link; the public description must not mention the author's city.

## Supported integrations
Not applicable — the header builds on Home Assistant's dashboards, not on an integration: no `## Supported integrations` section.

## Source layout
- `src/` holds ES modules (entry `src/index.js`), concatenated in the order of the entry file by `scripts/bundle.mjs` (called by `scripts/build.mjs`) into the classic script the card ships as: import lines removed, `export` keywords dropped. Modules share one scope, so keep top-level names unique across modules; a new module must be listed in the entry file.
- Translations: one file per language in `i18n/<lang>.js` (`export default { … };`), gathered by the table file next to them and rebuilt into a single object literal at build for `scripts/i18n-split.mjs`.
- Tests evaluate the bundle (`test/source.mjs`), not a source file.

- Sports scenes: `src/sports.js` (`dhSports`, given core.js's helpers) is built into a file of its own,
  `dist/dashboard-header.sports.js`, loaded when a sport is shown (`src/sports-scenes.js`, which also has their icon, accent
  and keys). A helper it needs goes through the call in core.js. Their people are drawn by `scripts/sports/build.py`
  from `scripts/sports/people.json` into `sports/<scene>.svg`: never edit those files by hand, run the script. jsDelivr serves
  them at the tag of the version (`@__VERSION__`), so a changed drawing needs a bump, and before the release the header of
  `main` draws its plain people (`plainFigure`). jsDelivr refuses a repository over 50 MB: watch `screenshots/`.
- A person of a sports scene is named by its pose and its `x` (`kick-1128`), or by `id` once it has moved: keep the names of
  `people.json` in step. A board never shows a value that was not given.
- `npm run build` ends with `scripts/minify.mjs` (esbuild): what is released and captured is minified, never the sources or what the unit tests read.

## Translations
- English is the source. Keep every language in sync when a user-facing string changes.
- Languages to keep in sync: en, fr, de, es, it, nl, pt, pl, sr, sr-Latn, ro, da, sv, bg, ru, uk, hu, sk, cs, sl, lv, el (no Irish or Maltese).
- The header's few strings stay inline in `STRINGS` (src/dashboard-header.js); there is no per-language split.

## Screenshots — do not edit or commit them by hand
The Screenshots workflow regenerates them on the PR branch and commits them as the
`juju35-screenshots[bot]` GitHub App, so the PR checks re-run on that commit by themselves.
Comparison is exact. They are English, with light/dark twins, neutral/mock data, and never
real family names. **One GIF per distinct animation/state/variant** (not one per repo).
No capture that serves no purpose: every file in `screenshots/` is shown in the README, and the README shows only captures the scripts render — `scripts/check_screenshots.py` (pre-commit hook `screenshots-used`, run in CI) fails otherwise. A capture no longer shown is removed from the screenshot list and deleted; a new one is added to the README with its twin. Tests on `screenshots/` flag only orphan files, never a capture just listed and not rendered yet (the workflow commits it after the first push).

## Header — UX & rendering
- Check rendering under **WebKit/Safari** (give SVGs explicit sizes; a `subgrid`-at-`:hover` bug has bitten before).
- New scene or visual rework: **propose design options to choose from** before implementing.
- The header builds on Home Assistant's `hui-root` (header, `.toolbar`, `--header-height`): when a frontend release
  changes it, compare with `src/panels/lovelace/hui-root.ts` and keep the stand-in in `scripts/screenshots.mjs` in step.
- Redraws go through the banner's `_redraw()` (one per frame), never `render()` from a subscription. A piece of a scene with
  hundreds of nodes and no state goes through `part(c, svg)`: it is written once and left alone (`data-part`).
- Native toolbar buttons are never replaced, only restyled; edit mode keeps the native header. On subviews the banner's
  back button calls Home Assistant's own back (`hui-root._goBack`, else the link inside the hidden arrow — a click sent
  to the arrow host is ignored since the arrow became a link), so `back_path` stays Home Assistant's.

## Conventions
- Prefer YAML over UI configuration; keep configurations minimal; test iteratively.
- Keep `ha-*` repos **independent**: no shared/factored code across repos — duplication is fine.
- English-only README and screenshots; mock/neutral data in any published screenshot.
- Call it the **Marketplace** (Home Assistant 2026.11), not HACS, in docs, issue comments
  and user replies.
- Reply to GitHub issues in the **language of the issue / reporter**, not French by default.
