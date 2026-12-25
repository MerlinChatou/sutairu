# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Sutairu (`@merlin-chatou/sutairu`) is an on-demand (JIT) utility CSS framework published to npm. It watches a user's project files, extracts class names, and writes only the CSS those classes need, together with reset, base and theme stylesheets and embedded SVG icons. It is plain ESM JavaScript (`"type": "module"`), with no build step and no TypeScript. Node is pinned through Volta (`24.x`).

## Commands

```bash
npm test                                   # node --test (runs test/*.test.js)
node --test test/grouper.test.js           # one test file
node --test --test-name-pattern="compiler: bg-green" test/compiler.test.js   # one test case
npm run test:update                        # regenerate test/compiler.test.js.snapshot
node bin/cli.js -w ./some/dir -o ./dist/out.css -v   # run the compiler locally (watch mode, never exits; -v is --verbose)
node bin/cli.js -V                         # print the version (read from package.json) and exit
cd playground && node ../bin/cli.js        # rebuild playground/style.css + style.min.css (playground/sutairu.config.js, --once)
node bin/playground.js                     # local playground on http://127.0.0.1:3000 (or the next free port)
```

Icon scripts (see `src/icons/README.md` for the full workflow):

```bash
npm run add:icon ./src/icons/raw/<category>/<name>.svg
npm run add:icons          # reprocess all raw icons
npm run move:icon          # rename or move an icon
npm run remove:icon
```

## Compilation pipeline

`bin/cli.js` → `src/config.js` → `src/processor.js` → `src/compiler.js` → `src/grouper.js` → `src/walker.js` → `src/resolver.js` / `src/cssGenerator.js`

1. **Config** (`config.js`, `loader.js`): CLI flags (commander) take priority over `sutairu.config.js` in the cwd, which takes priority over defaults. The CLI safelist and the config-file safelist are merged.
2. **Scan** (`processor.js#scanFile`, `patterns.js#extractClasses`): token-based, like Tailwind. Every run of class characters in the file becomes a candidate, after stripping wrapping punctuation and a Svelte `class:` prefix. A candidate is kept if it is lowercase, starts with a letter (optionally after `!`/`-`), has balanced brackets, and has only known variants (otherwise it is dropped silently). Unknown candidates simply resolve to nothing, so static lookups must use `Object.hasOwn` (words like `constructor` are scanned). Results go into the module-level `fileClassMap` (file → Set of classes). Chokidar add, change and unlink events update the map, and a 100 ms debounce triggers a rebuild.
3. **Group** (`grouper.js`): each class is split on `:`. The last segment is the utility and the earlier ones are variants, giving a nested tree such as `{ _utilities, dark: { md: { _utilities } } }`.
4. **Walk** (`walker.js`): it runs twice, once for components and once for utilities. Their output goes into `@layer components` and `@layer utilities` (`compiler.js`). For each node, every variant in the path is looked up in `src/variants/index.js`. A variant returns `{ wrapper(content), selector(sel) }`. Media-query variants wrap the output, and pseudo-class variants change the selector. Wrappers are applied from the inside out.
5. **Resolve** (`resolver.js`): the resolver tries the static `rules` map (O(1) lookup) first, then each regex in `patterns`, in order.
6. **Emit** (`cssGenerator.js`): builds the selector (variant path + rule selector, escaped through `utils/escaper.js`) and adds `!important` when the rule config sets `isImportant`.
7. **Finalize** (`processor.js#generateCSS`): adds static CSS files in front of the generated CSS, tree-shakes the theme variables (`utils/tree-shake.js`: definitions in `theme-defaults.css` and the theme files other than `core.css` are dropped unless reachable through `var()` from the generated CSS, the always-shipped static files, `--tokens` in scanned files or `--` safelist entries; off with `treeShake: false` / `--no-tree-shake`), removes the themes' Google Fonts `@import` when `fonts: false` / `--no-fonts`, hoists every remaining `@import` to the top (`utils/css-hoist.js`), minifies with lightningcss, and writes both `X.css` and `X.min.css`.

`src/compiler.js#compileCSS(classes)` is pure and has no file I/O. Tests and the browser playground (`playground/index.html` imports it directly) use it, and it is also exported as `@merlin-chatou/sutairu/compiler`.

## Rule modules (`src/rules/`)

Each module exports `rules` (a static map keyed by class name), `patterns` (`[{ test: RegExp, parse(match) }]`), or both. Both return a rule config:

```js
{ isImportant?, rules: [{ selector, identifier?: ".", prefix?, suffix?: ":hover"|"::before", declarations: [{ prop: value }, …] }] }
```

- A new module has to be imported and added to the `utilities` or `components` array in `src/rules/index.js`. Otherwise it is never resolved.
- Most utilities accept a leading `!` for importance. The pattern captures it, and `selector` keeps the raw class (e.g. `!bg-red-500/50`), which is escaped later.
- `src/rules/utils.js` holds the shared unit regex fragments, `colorsList` (the allowed color names), and `convertToOklch`. That function maps `color-shade/opacity` to `var(--su-<color>)`, `oklch(from …)` or `color-mix(…)`.
- Component rules only reference CSS variables (e.g. `--su-btn-primary-bg`). Themes supply the values.

### Naming

Sutairu is not a Tailwind clone, and its class names are the reference. Do not rename a class, change its value or add an alias to match Tailwind (`d-flex`, `pos-rel`, `top-4` = `4%` and `first:` styling the children are all deliberate). If the two differ, Tailwind is welcome to align with Sutairu, as the gallon is with the litre. Judge a class only against Sutairu's own rules and docs: a bug or an inconsistency between Sutairu classes is worth raising.

## Variants (`src/variants/`)

Each variant is one file that exports a factory returning `{ wrapper, selector }`, and it must be registered in `src/variants/index.js`. If a class uses an unknown variant, the walker logs a warning.

## Static CSS and themes

- `src/base/` contains `reset.css` and `base.css`, which are always included, plus `tooltip.css` and `loaders/*.css`. The tooltip and loader files are added only when a scanned class's utility (after variants and `!`) is exactly one of their class names. The matching rules are hard-coded in `processor.js#generateCSS`, so a new loader animation needs an entry there.
- `src/themes/<name>/` needs all of these files: `core.css`, `button.css`, `input.css`, `modal.css`, `card.css`, `code.css`, `tooltip.css`, `toast.css`, `typography.css`. The list is hard-coded in `processor.js`. Every selector in a theme must start with `[data-theme="<name>"]` (dark mode: `[data-theme="<name>"][data-color-scheme="dark"]`). The default theme `sutairu` also uses `:root:not([data-theme])`, so it never leaks into a page that picks another theme. Theme files are not in any `@layer`.
- `src/base/theme-defaults.css` holds shared defaults (the input and tooltip variables, mostly formulas built from the palette). It sits in `@layer base` on `:root, [data-theme]`, so any value a theme sets wins, and the formulas are recomputed with each nested theme's palette. Put a new variable here when every theme can derive it, and in each theme only when it is a real design choice.
- `test/themes.test.js` enforces this: required files, selectors scoped to the theme's own name, and every `--su-*` variable read without a fallback by `src/base` or `src/rules` being defined by the theme or the shared CSS. `KNOWN_UNDEFINED` lists variables no theme defines yet.

## Icons

- `src/icons/raw/<category>/*.svg` are the source drawings. The `add:icon` script writes the optimized SVG to `src/icons/svg/`, the path data to `src/rules/icons/data/<category>.js`, and an entry to `src/rules/icons/meta/icons-meta.json`.
- Commit all four outputs together. `test/icon.test.js` checks that raw, svg, data and meta stay consistent.
- The class is `i-<name>`. The suffixes `-solid`, `-thin` and `-wide` mark style variants.
- `icons-meta.json` needs hand-filled `tags` and `related` (used by the website search).

## Tests

- `test/compiler.test.js` creates one snapshot test per class listed in `test/fixtures.js`, grouped by rule file.
- When you add or change a rule, add example classes to `fixtures.js`, including the `!` form and a variant or two. Then run `npm run test:update` and review the snapshot diff.
- `test/toast.test.js` and `test/toaster.test.js` run `lib/Toast.js` and `lib/Toaster.js` in a happy-dom page (dev dependency). `test/dom.js` puts its DOM globals on `globalThis`, timers stay Node's own (mock them with `t.mock.timers`). Compare DOM nodes with its `same()` helper: when `assert.equal` fails on a happy-dom node, printing it never ends and the run hangs.

## Documentation (`docs/`)

- One Markdown page per rule family or component, in `docs/<category>/<page>.md`. The folder ships in the npm package (`files` in `package.json`), and sutairu-website builds its pages from `node_modules/@merlin-chatou/sutairu/docs`, adding the `/docs/v1/` level from the package's major version. The page path is the id the website opens (`layout/flex`), so renaming or moving a page breaks the website's `data-documentation` links.
- Every page starts with a `# Title` line (the website uses it as the modal title). The folder holds no frontmatter and no files other than `.md`. Live demos are raw HTML using Sutairu classes only. Demo images use root paths (`/images/…`) served by the website.
- `test/docs.test.js` compiles every class in `class="…"` attributes and in inline code like `` `.td-none` ``, and fails on any that gives no CSS. Classes styled only through a parent (`header`, `tip-body`, `selected`, …) go in its `HOOKS` list, which is checked against `src/`.
- When a rule changes, update its page in the same commit.
- The website cannot show links between pages yet, and its build rejects relative links.

## Other entry points

- `index.js` and `lib/` hold small browser-side runtime helpers (`Modal`, `Masonry`, `Toast`, `Toaster`, `Utils`). They are separate from the compiler.

## Conventions

- Commit messages use Conventional Commits with a scope, e.g. `feat(icons): …`, `fix(themes): …`, `chore(release): x.y.z`.
- The owner's own changes skip pull requests: they go on a local `feat/…` or `fix/…` branch that is merged straight into `main`. When working for the owner, do not offer or open a pull request; once work is committed, the follow-up to offer is the merge into `main`. Contributions from other people still come in as pull requests against `main` (CI runs on them), and reviewing or checking those out is normal work.
- Releases use git-flow style `release/x.y.z` branches merged into `main`. Pushing a `v*` tag triggers the npm publish workflow (`.github/workflows/publish.yml`). CI runs `npm test` on pushes and PRs to `main`.
- `CHANGELOG.md` ships in the package. Add a line under "Unreleased" with each notable change, and rename that heading to the version in the `chore(release): x.y.z` commit on the release branch.
