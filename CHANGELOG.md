# Changelog

Notable changes to `@merlin-chatou/sutairu`. Versions follow [Semantic Versioning](https://semver.org/).

## Unreleased

### Added

- `fonts: false` (or `--no-fonts`) leaves the Google Fonts imports out of the CSS, so visitors' browsers no longer contact Google. The themes keep their font names, ready for fonts you host yourself: see the new Fonts section of `core/themes`. Google Fonts stays on by default.

### Changed

- The npm page has a clearer description, more keywords and a link to [sutairu.dev](https://sutairu.dev). The README gives the size of the CSS with all five themes.

## 1.8.1

### Fixes

- Table cells use the theme's base line height (`--su-lh-base`) instead of `1`, so the lines of a wrapped cell no longer touch and inline `<code>` boxes no longer overlap. Rows with a single line get slightly taller too (8px at the default font size). `lh-*` on the table still changes it, and tables inside `prose` keep following `--su-prose-lh`.

## 1.8.0

### Added

- `ji-*` sets `justify-items` and `pc-*` sets `place-content`, completing the alignment classes (`ai-`, `as-`, `ac-`, `jc-`, `js-`, `pi-`). `jc-stretch` is new too.
- Coordinates and translations accept fractions, like `w-1/2` does: `top-1/2` is `50%` of the container and `mv-x-1/2` is `50%` of the element.
- `fb-full` sets `flex-basis: 100%`.
- New documentation page, `core/numbers`: what a number without a unit means for each class.

### Changed

- `z-raised` is `1` instead of `0`, so a raised element sits above its `z-base` neighbours whatever their order in the page.

### Fixes

- Security: `sutairu-play` no longer gives access to other files. It answered requests from the whole network and followed `../` in the path, so anyone on the same network could read your files while it was running. It now listens on `127.0.0.1` only and serves nothing but the playground and the compiler sources.
- `sutairu-play` uses the next free port when 3000 is taken, instead of crashing.
- `toaster.show(element)` moves a toast already written elsewhere in the page into the toaster. It used to leave it where it was, outside the stack.
- `h-screen`, `min-h-screen` and `max-h-screen` give `100vh`, as documented. They used to give `100vw`, the width of the viewport.
- The `!` form works for number and bracket sizes (`!w-4`, `!w-1/2`, `!h-[3px]`), corner radius (`!r-2`), `!jc-*`, `!as-*` and text alignment (`!text-center`). The rule was written for the class without its `!`, so the important class did nothing and every plain `w-4` in the page became important.
- `border`, `outline` and the `*-transparent` colours (`bg-`, `text-`, `b-`, `bt-`…, `ol-`) accept the `!` form, which gave no CSS.
- `-mv-middle`, `-mv-x-middle` and `-mv-y-middle` move by `50%`, as documented. The minus sign was ignored, so they moved by `-50%`.
- Ordinary words found in scanned files, such as `top-level`, `left-side` or `z-index`, no longer add invalid rules (`top: NaN%`, `z-index: index`) to the output.
- Table headers (`<th>`) take the theme's title colour. The rule read a variable that does not exist, so they kept the colour of the surrounding text.
- `b-auto` is removed: `auto` is not a border style, so browsers ignored it. `ol-auto` stays, since `auto` is valid for outlines.
- `pe-visible-painted`, `pe-visible-fill` and `pe-visible-stroke` replace `pe-visiblePainted`, `pe-visibleFill` and `pe-visibleStroke`. The scanner skips words with capitals, so the old names only worked through the safelist: rename them there if you used one.

## 1.7.0

### Changed

- Theme variables are tree-shaken. The bundle keeps only the variables the generated classes read (and those they depend on), every variable of each theme's `core.css`, the `--tokens` found in the scanned files and the safelist entries starting with `--`. An empty page goes from 29.3 KB to 7.3 KB minified with one theme, and from 113.6 KB to 19.1 KB with all five. `--no-tree-shake` (or `treeShake: false`) keeps every variable.

### Fixes

- `input-group` takes links styled as buttons (`<a class="btn">`): they lose their own border and corners like a `<button>` does. Buttons in a group get the same vertical padding as an input, so a group made only of buttons no longer shrinks to the height of its text.
- `input-group` draws one 1px separator between each pair of children. Two middle children both drew a border on each side, so their separator was twice as thick, and a group of two children had none.
- A focused button (keyboard focus) keeps a border of its own colour. In every theme, `btn-primary`, `btn-success`, `btn-danger`, `btn-warning`, `btn-info`, `btn-neutral` and `btn-dark` took the border of the secondary button's hover state instead.
- In watch mode, a loader or tooltip class added after the first build now brings in its CSS. The static CSS was cached by the first build, so files it did not need were never loaded.

### Added

- `hy-none`, `hy-manual` and `hy-auto` set `hyphens`. With `hy-auto` the browser splits long words using the dictionary of the element's `lang`, which keeps `text-justify` even on narrow screens.
- Toasts and toaster. `toast` is a notification with an icon, a `title`, a `content` text and a `btn-close`, laid out in the order of the markup. `data-type` (`primary`, `success`, `danger`, `warning`, `info`, `neutral`) sets the colour of its icon and progress bar. `toaster` stacks toasts and is placed with utilities; `toaster-top` reverses it for the top of the screen, and `toaster-stack` collapses it into strips until hover or focus, with a CSS-only animation. Each theme has a `toast.css` with the `--su-toast-*` variables. The new `Toast` and `Toaster` JS classes close, time and announce toasts, and build them from a `<template>` written in the page, so only the classes you use are generated.

## 1.6.1

### Fixes

- `<kbd>` keeps its dark text in light mode. `--su-kbd-text` was only defined in the dark color scheme, so in light mode a key inherited its parent's color and was unreadable inside tooltips.
- Keys get their theme shadow again: themes defined `--su-box-shadow` instead of the `--su-kbd-shadow` that `<kbd>` reads, and the offsets were in the wrong positions (offset-x as the y offset, offset-y as the blur).

## 1.6.0

- Textareas no longer inherit `line-height: 1`: they use the new `--su-input-textarea-lh` variable, which defaults to the theme's `--su-lh-base` and can be set per theme.
- Academics theme: softer text on danger buttons (cream in light mode, the body color in dark mode), the body color on dark buttons in dark mode, and dark text on warning buttons, whose white text had too little contrast.
- The scanner now extracts classes from every token of a file instead of only `class="…"` attributes, so it finds classes in JSX expressions, Svelte class lists, Vue `:class` bindings, `clsx()`/`cn()` calls and plain strings in `.js`/`.ts` files. Unknown tokens generate no CSS.
- New `*:` variant to style the direct children of an element (`*:mb-4`), with zero specificity so a class on the child wins.
- New `prose` component (`prose`, `prose-sm`, `prose-lg`, `prose-xl`) to style generated HTML such as Markdown output. Add `not-prose` to opt a block out.
- New utilities: flex shorthand (`flex-1`, `flex-auto`, `flex-initial`, `flex-none`), auto-fit and auto-fill grids (`grid-fit-16rem`, `grid-fill-240`), `list-*` for list style and position, and `ow-*` for `overflow-wrap`.
- New `va-*` utility for `vertical-align`: the keywords (`va-middle`, `va-text-top`, `va-super`, …), `va-0`, and lengths such as `va-0.2em` or `-va-0.1em` to nudge an inline element up or down.

## 1.5.0

- New `order-*` utility for flex and grid items: `order-<n>`, `-order-<n>`, `order-first`, `order-last`, `order-none` and the CSS-wide keywords.
- Academics theme: secondary buttons use the body text color, with the title color on hover in both color schemes. Disabled secondary buttons in dark mode keep white text so the label stays readable.

## 1.4.0

- The documentation now lives in `docs/` and ships in the npm package. It moved from sutairu-website along with its history, and `npm test` checks that every class it uses generates CSS.
- A class with an unknown variant (`hovr:bg-red`) now generates no CSS, where it used to generate the utility without the variant. The compiler warns once per unknown variant, and classes like `constructor:` or `__proto__:` no longer crash it.
