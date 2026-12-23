# Sutairu

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

[Sutairu](https://sutairu.dev) is a lightweight, high-performance utility CSS framework designed to scan your project files and generate optimized, atomic styles in real time. It also includes hundreds of embedded icons that are compiled on demand directly into your CSS.

## Installation

Install [Sutairu](https://sutairu.dev) as a development dependency:

```bash
npm install -D @merlin-chatou/sutairu
```

Once installed, Sutairu exposes two binaries via your project's scripts or `npx`:

* `sutairu` — The core CSS compiler CLI.
* `sutairu-play` — The interactive local playground launcher.


## Configuration File

[Sutairu](https://sutairu.dev) automatically looks for a `sutairu.config.js` file in your root directory. You can define your default build options right in your project:

```javascript
// sutairu.config.js

export default {
  watch: "./src, ./static",
  themes: "sutairu,swiss",
  output: "./generated/sutairu.css",
  themesJson: "./generated/sutairu-themes.json", 
  ext: "html,svelte",
  verbose: false,
  label: 'SUTAIRU',
  once: false,
  treeShake: true,
  safelist: ['bg-red-500', 'flex', 'hidden'],
};
```

The `sutairu.config.js` file is loaded once when the compiler starts up. If you modify your configuration options while running in watch mode, you will need to restart Sutairu for the changes to take effect.

## CLI Usage & Options

You can invoke the CLI directly using `npx`:

```bash
npx sutairu [options]
```

Any options passed via the command line will automatically override your `sutairu.config.js` settings.

### Available Options


| Option | Alias | Description | Default |
| --- | --- | --- | --- |
| `--watch` | `-w` | Folders or glob patterns to monitor for changes | `./src` |
| `--output` | `-o` | Destination path for the generated CSS file | `./dist/sutairu.css` & `./dist/sutairu.min.css` |
| `--theme-json` | `-j` | Destination path for the generated themes JSON file | `''` |
| `--ext` | `-e` | Comma-separated list of file extensions to scan | `html,js,jsx,ts,tsx...` |
| `--themes` | `-t` | Comma-separated list of themes to include in the build | `default` |
| `--safelist` | `-s` | Comma-separated list of classes to always include | `''` |
| `--verbose` | `-v` | Show detailed logs and build performance metrics | `false` |
| `--label` | `-l` | Custom prefix for the console logger | `SUTAIRU` |
| `--once` | | Scan the folders, build the CSS once and exit instead of watching | `false` |
| `--no-tree-shake` | | Keep every theme variable, even those no class or file reads (`treeShake: false` in the config file) | tree-shaking on |
| `--version` | `-V` | Print the installed Sutairu version and exit | |

### Examples

#### Using the Configuration File

If you have a `sutairu.config.js` set up, simply run:

```bash
npx sutairu
```

#### Override with CLI Flags

Watch specific directories and output to a custom path on the fly:

```bash
npx sutairu -w "./src" -o "./assets/main.css" -v
```

#### Safelist Dynamic Classes

Force [Sutairu](https://sutairu.dev) to include specific classes in the final CSS output even if they aren't statically detected during file scanning—ideal for dynamically constructed classes (e.g., `bg-${color}-500`):

```bash
npx sutairu -s "bg-red-500,flex,hidden,opacity-50"
```

#### Multiple Themes

Generate a CSS bundle combining specific themes:

```bash
npx sutairu -t "sutairu,swiss,adjuvio"
```


## How Classes Are Detected

Sutairu does not look for `class="…"` attributes. It reads every token of each scanned file that could be a class name, whatever surrounds it (quotes, backticks, brackets, whitespace), and the compiler keeps only the classes it knows. So classes are found wherever you write them:

```svelte
<div class="d-flex p-2">                                   <!-- HTML -->
<div class={['d-flex p-2', dragging && 'bg-accent/8']}>    <!-- Svelte 5 list -->
<div class={{ 'b-accent': dragging }}>                     <!-- Svelte 5 object -->
<div class:bg-accent/8={dragging}>                         <!-- Svelte directive -->
<div class={open ? 'd-block' : 'd-none'}>                  <!-- ternary -->
<button class={clsx('btn', primary && 'btn-primary')}>     <!-- helpers -->
```

```js
// Plain strings in .js / .ts files
const DEFAULT_CLASSES = { p: 'mt-0 mb-4', img: 'h-auto' };
```

React `className={…}` and Vue `:class="{ … }"` work the same way.

A token is kept when it:

- starts with a lowercase letter, optionally preceded by `!` (important) and `-` (negative);
- contains no uppercase letter (so `isActive` or `DEFAULT_CLASSES` are skipped);
- uses only letters, digits and `- _ : ! . / % ( ) [ ] , #`, with balanced brackets (`lh-1.6`, `top-100%`, `bg-accent/8`, `grid-cols-[200px_minmax(0,1fr)]`);
- has only known variants before its last `:` (`md:dark:hover:p-2`). Tokens such as `node:fs` or `https://…` are dropped, and so is a mistyped variant like `drak:p-2`. Run with `--verbose` to list the candidates found in each file.

Punctuation picked up from the surrounding code is stripped (`p:` → `p`, `.d-flex` → `d-flex`, `clsx(` → `clsx`).

A common word that happens to be a class (`card`, `modal`, `tip`) adds its rule to the output even if it only appears in a comment or a sentence. This costs a few bytes and never breaks the page. Class names built at runtime (`` `bg-${color}-500` ``) cannot be detected: add them to the [safelist](#safelist-dynamic-classes).


## Theme Variables Are Tree-Shaken

Each theme defines hundreds of CSS variables (every button colour in every state, code highlighting colours, prose spacing...). Sutairu ships only the ones your page can read: the variables used by the generated classes, and the variables they depend on. A page that uses no button gets no `--su-btn-*` variable, and each extra theme in `--themes` costs only the variables in use.

These are always kept:

- every variable in a theme's `core.css` (palette, semantic colours, fonts, headings, links), so your own CSS can always read `--su-accent`, `--su-body`, `--su-blue`...;
- any `--name` token found in the scanned files (`style="--su-accent: red"`, `var(--su-btn-primary-bg)` in a `<style>` block or a `.svelte` file, `setProperty('--su-card-bg', …)` in JavaScript);
- any safelist entry starting with `--`.

If a stylesheet that Sutairu does not scan (a `.css` file not listed in `--ext`) reads a component variable such as `--su-btn-primary-bg`, add it to the safelist (`-s "--su-btn-primary-bg"`), add `css` to `--ext`, or turn tree-shaking off with `--no-tree-shake`.


## Playgrounds

Experiment with Sutairu classes and preview components directly in your browser using the **[Interactive StackBlitz Playground](https://stackblitz.com/edit/sutairu?file=index.html)**.

Prefer working locally? Launch the interactive playground straight from your terminal (note that it only displays the generated utility classes matching your input, omitting reset, base, and theme styles):

```bash
npx sutairu-play

```



## Documentation

The documentation lives in [`docs/`](docs/), one Markdown page per rule family or component, and ships in the npm package (`node_modules/@merlin-chatou/sutairu/docs`). [sutairu.dev](https://sutairu.dev) builds its pages from the installed package, so the site always documents the version it uses.

When you add or change a rule, update its page in the same change. `npm test` compiles every class used in the docs' examples and fails on any that gives no CSS. Links between pages are relative paths to `.md` files, but the website cannot show them yet, so avoid them for now.



## Contributing & Icons

To add new icons to the library, follow [these instructions](https://github.com/MerlinChatou/sutairu/blob/main/src/icons/README.md).



