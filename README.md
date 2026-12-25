# Sutairu

[![npm](https://img.shields.io/npm/v/@merlin-chatou/sutairu)](https://www.npmjs.com/package/@merlin-chatou/sutairu)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**An on-demand CSS framework with utilities, components, themes and icons.** Sutairu reads your project files and writes only the CSS they use.

**[Documentation](https://sutairu.dev)** · **[Icons](https://sutairu.dev/icons)** · **[Try it on StackBlitz](https://stackblitz.com/edit/sutairu?file=index.html)**

## Why Sutairu

### Change the whole look with one attribute

A theme sets the colours, fonts, headings, buttons, inputs, cards, modals and toasts together. Five are included: `sutairu`, `swiss`, `adjuvio`, `amelie` and `academics`. Switch between them on the `<html>` element, without touching your markup:

```html
<html data-theme="swiss" data-color-scheme="dark">
```

Every theme has a light and a dark version.

### More than 1,600 icons, in your CSS

Write `i-` and a name. Only the icons you use are compiled, straight into the stylesheet: no icon font, no sprite, no JavaScript. They take the size and colour of the text around them.

```html
<i class="icon i-home-solid"></i>
<i class="icon i-check text-green fs-2xl"></i>
```

Put them in a `stack` to layer them and make new ones:

```html
<div class="stack text-red">
  <i class="icon i-circle-solid"></i>
  <i class="icon i-times-solid text-white fs-0.6em"></i>
</div>
```

### Components, with JavaScript only where it helps

Buttons, cards, inputs, badges, loaders and tooltips are plain CSS. Modals and toasts come with small helpers that handle opening, closing, focus and timers:

```js
import { Modal, Toaster } from "@merlin-chatou/sutairu";

Modal.init(); // opens and closes modals from data-open-modal / data-close-modal

const toaster = new Toaster("#toaster"); // builds toasts from a <template> in your page
toaster.show({ type: "success", title: "Changes saved" });
```

See the [modal](docs/components/modal.md) and [toast](docs/components/toast.md) pages for the markup.

### You ship only what you use

Unused classes are never generated, and unused theme variables are removed too. A page without a button carries no button colours. The base, with the reset and one theme, is about 7.7 KB minified (2.3 KB gzipped). Extra themes stay cheap: the CSS for all the HTML examples on this page is about 4.1 KB gzipped with one theme, and 5.6 KB with all five.

## Getting Started

**1. Install** Sutairu as a development dependency (Node 22.22 or later):

```bash
npm install -D @merlin-chatou/sutairu
```

**2. Create `sutairu.config.js`** at the root of your project:

```js
// sutairu.config.js
export default {
  watch: "./src",
  output: "./dist/sutairu.css",
  themes: "sutairu,swiss",
};
```

Your `package.json` needs `"type": "module"` so that Node can read this file.

**3. Write some HTML** in `src/index.html`:

```html
<!doctype html>
<html lang="en" data-theme="sutairu">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="stylesheet" href="../dist/sutairu.min.css" />
  </head>
  <body class="p-4">
    <div class="card max-w-sm mx-auto p-4 flex-col gap-4">
      <h1 class="h3 m-0"><i class="icon i-check text-green"></i> It works</h1>
      <p class="m-0">Change <code>data-theme</code> to <code>swiss</code> and reload.</p>
      <button class="btn btn-primary">Get started</button>
    </div>
  </body>
</html>
```

**4. Run Sutairu.** It builds the CSS, then rebuilds it each time a file changes:

```bash
npx sutairu
```

Add `--once` to build once and exit, for example before a deployment. Each build writes `sutairu.css` and `sutairu.min.css`.

Next, browse the classes on [sutairu.dev](https://sutairu.dev).

## Browser Support

Sutairu targets modern browsers only. Its colours rely on the CSS relative colour syntax, which sets the minimum:

| | Chrome / Edge | Safari | Firefox |
| --- | --- | --- | --- |
| **Sutairu** | 122 | 18 | 128 |
| **Tooltips** (CSS anchor positioning) | 129 | 26 | 147 |

A few details need more recent browsers, and the page still works without them:

- the opening animation of `toaster-stack` uses `interpolate-size`, in Chromium 129 and later only for now. Elsewhere the stack opens and closes without animation;
- `text-pretty` has no effect in Firefox, nor in Safari before version 26;
- themes use `font-size-adjust` to even out the size of their fonts. Chrome supports it from version 127.

By default, the themes load their fonts from Google Fonts. See [Fonts](#fonts) to turn this off or host them yourself.

## Documentation

The full documentation, with live examples, is on **[sutairu.dev](https://sutairu.dev)**. The same pages are in [`docs/`](docs/) and ship in the npm package.

To experiment with the classes locally, run the playground. It shows the CSS generated for the classes you type, without the reset, base and theme styles:

```bash
npx sutairu-play
```

# Reference

## Configuration File

Sutairu reads `sutairu.config.js` in the folder where you run it. Every option is optional:

```js
// sutairu.config.js
export default {
  watch: "./src, ./static",
  output: "./generated/sutairu.css",
  ext: "html,svelte",
  themes: "sutairu,swiss",
  themesJson: "./generated/sutairu-themes.json",
  safelist: ["bg-red-500", "d-flex", "d-none"],
  treeShake: true,
  fonts: true,
  once: false,
  verbose: false,
  label: "SUTAIRU",
};
```

The file is read once, at startup: restart Sutairu after changing it.

## CLI Options

```bash
npx sutairu [options]
```

Command line options take priority over the configuration file. The two safelists are merged.

| Option | Alias | Config key | Description | Default |
| --- | --- | --- | --- | --- |
| `--watch` | `-w` | `watch` | Folders to scan and watch, separated by commas | `./src` |
| `--output` | `-o` | `output` | CSS file to write. The minified file goes next to it, as `.min.css` | `./dist/sutairu.css` |
| `--ext` | `-e` | `ext` | File extensions to scan, separated by commas | `html,js,jsx,ts,tsx,vue,svelte,astro,php,md,mdx` |
| `--themes` | `-t` | `themes` | Themes to include, separated by commas | `sutairu` |
| `--themes-json` | `-j` | `themesJson` | Write the list of included themes to this JSON file | none |
| `--safelist` | `-s` | `safelist` | Classes to always include, separated by commas (an array in the config file) | none |
| `--no-tree-shake` | | `treeShake: false` | Keep every theme variable, even those nothing reads | tree-shaking on |
| `--no-fonts` | | `fonts: false` | Do not load the theme fonts from Google Fonts | fonts loaded |
| `--once` | | `once` | Build once and exit instead of watching | `false` |
| `--verbose` | `-v` | `verbose` | Show detailed logs (`--no-verbose` turns them off) | `false` |
| `--label` | `-l` | `label` | Prefix of the log lines | `SUTAIRU` |
| `--version` | `-V` | | Print the version and exit | |

For example, to scan another folder, write to another file and include three themes:

```bash
npx sutairu -w "./templates" -o "./assets/main.css" -t "sutairu,swiss,adjuvio"
```

### Safelist

Sutairu cannot see class names built at runtime, such as `` `bg-${color}-500` ``. List the ones you need, and they are always included:

```bash
npx sutairu -s "bg-red-500,d-flex,d-none,opacity-50"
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

A common word that happens to be a class (`card`, `modal`, `tip`) adds its rule to the output even if it only appears in a comment or a sentence. This costs a few bytes and never breaks the page. Class names built at runtime (`` `bg-${color}-500` ``) cannot be detected: add them to the [safelist](#safelist).

## Theme Variables Are Tree-Shaken

Each theme defines hundreds of CSS variables (every button colour in every state, code highlighting colours, prose spacing...). Sutairu ships only the ones your page can read: the variables used by the generated classes, and the variables they depend on. A page that uses no button gets no `--su-btn-*` variable, and each extra theme in `--themes` costs only the variables in use.

These are always kept:

- every variable in a theme's `core.css` (palette, semantic colours, fonts, headings, links), so your own CSS can always read `--su-accent`, `--su-body`, `--su-blue`...;
- any `--name` token found in the scanned files (`style="--su-accent: red"`, `var(--su-btn-primary-bg)` in a `<style>` block or a `.svelte` file, `setProperty('--su-card-bg', …)` in JavaScript);
- any safelist entry starting with `--`.

If a stylesheet that Sutairu does not scan (a `.css` file not listed in `--ext`) reads a component variable such as `--su-btn-primary-bg`, add it to the safelist (`-s "--su-btn-primary-bg"`), add `css` to `--ext`, or turn tree-shaking off with `--no-tree-shake`.

## Fonts

By default, the CSS imports the fonts of each included theme from Google Fonts. The browser of every visitor then contacts Google's servers, which receive the visitor's IP address, and text waits for one more stylesheet before it settles.

To avoid this, set `fonts: false` in `sutairu.config.js`, or pass `--no-fonts`. The generated CSS then loads nothing from another server. The themes keep their font names, so you can host the files yourself with `@font-face`; without them, the browser uses the next font in the list. The [themes page](docs/core/themes.md) lists the fonts of each theme and gives an example.

## Contributing

Contributions are welcome as pull requests against `main`. When you add or change a rule, update its page in `docs/` in the same change: `npm test` compiles every class used in the docs and fails on any that gives no CSS. Links between pages do not work on the website yet, so avoid them for now.

To add icons, follow [these instructions](https://github.com/MerlinChatou/sutairu/blob/main/src/icons/README.md).

## License

[MIT](LICENSE)
