# Vertical-Align Utilities

Vertical-align utilities move an inline, inline-block or table-cell element up or down relative to the line it sits on.

They map directly to the CSS `vertical-align` property. Unlike a relative offset (`pos-rel` with `top-*`), they change the element's place in the line box, so the line grows to fit it.

## Class Reference

| Class            | CSS                            | Description                                                          |
| ---------------- | ------------------------------ | -------------------------------------------------------------------- |
| `va-baseline`    | `vertical-align: baseline;`    | Default. Aligns the element's baseline with the parent's baseline.   |
| `va-top`         | `vertical-align: top;`         | Aligns the top of the element with the top of the whole line.        |
| `va-middle`      | `vertical-align: middle;`      | Aligns the middle of the element with the middle of lowercase letters. |
| `va-bottom`      | `vertical-align: bottom;`      | Aligns the bottom of the element with the bottom of the whole line.  |
| `va-text-top`    | `vertical-align: text-top;`    | Aligns the top of the element with the top of the parent's font.     |
| `va-text-bottom` | `vertical-align: text-bottom;` | Aligns the bottom of the element with the bottom of the parent's font. |
| `va-sub`         | `vertical-align: sub;`         | Lowers the baseline to the parent's subscript position.              |
| `va-super`       | `vertical-align: super;`       | Raises the baseline to the parent's superscript position.            |
| `va-0`           | `vertical-align: 0;`           | Same as `va-baseline`.                                               |
| `va-<n><unit>`   | `vertical-align: <n><unit>;`   | Raises the element by a length, e.g. `va-0.2em`, `va-2px`.           |
| `-va-<n><unit>`  | `vertical-align: -<n><unit>;`  | Lowers the element by a length, e.g. `-va-0.1em`.                    |

Lengths accept the same units as the spacing utilities (`px`, `rem`, `em`, `%`, `lh`, …). A number without a unit, such as `va-1`, gives no CSS: only `0` is allowed bare. Every class supports the `!` important flag (`!va-middle`) and all variants (`md:va-top`, `hover:va-super`).

## Behavior Overview

### Keywords

* Each keyword picks a reference line: the baseline, the middle of lowercase letters, the font's top or bottom, or the whole line's top or bottom.
* Use `va-middle` for icons and small images next to text.
* `va-sub` and `va-super` give the same offset as `<sub>` and `<sup>`, without changing the font size.

<div class="card p-3 fs-2xl">
<p>
  x <span class="fs-sm bg-accent va-baseline">baseline</span>
  <span class="fs-sm bg-accent va-top">top</span>
  <span class="fs-sm bg-accent va-middle">middle</span>
  <span class="fs-sm bg-accent va-bottom">bottom</span>
  <span class="fs-sm bg-accent va-text-top">text-top</span>
  <span class="fs-sm bg-accent va-text-bottom">text-bottom</span>
  <span class="fs-sm bg-accent va-sub">sub</span>
  <span class="fs-sm bg-accent va-super">super</span>
</p>
</div>

```html
<p>
  x <span class="va-baseline">baseline</span>
  <span class="va-top">top</span>
  <span class="va-middle">middle</span>
  <span class="va-bottom">bottom</span>
  <span class="va-text-top">text-top</span>
  <span class="va-text-bottom">text-bottom</span>
  <span class="va-sub">sub</span>
  <span class="va-super">super</span>
</p>
```

---

### Lengths

* A positive length raises the element; a negative one (`-va-*`) lowers it.
* Use `em` so the offset follows the font size.
* A percentage is relative to the element's own `line-height`.

<div class="card p-3">
<p>
  Text <span class="bg-accent va-0.5em">va-0.5em</span>
  <span class="bg-accent va-0">va-0</span>
  <span class="bg-accent -va-0.5em">-va-0.5em</span>
</p>
</div>

```html
<p>
  Text <span class="va-0.5em">va-0.5em</span>
  <span class="va-0">va-0</span>
  <span class="-va-0.5em">-va-0.5em</span>
</p>
```

---

### A glyph next to text

* Glyphs such as ▲ and ▼ sit on the baseline and can look too low or too high beside the label.
* A small length nudges the glyph alone, and the line height adapts.

<div class="card p-3 d-flex gap-2">
<button class="btn btn-secondary">Details <span>▼</span></button>
<button class="btn btn-secondary">Details <span class="va-0.1em">▲</span></button>
<button class="btn btn-secondary">Details <span class="-va-0.05em">▼</span></button>
</div>

```html
<!-- Baseline (default) -->
<button class="btn btn-secondary">Details <span>▼</span></button>

<!-- Nudged up and down -->
<button class="btn btn-secondary">Details <span class="va-0.1em">▲</span></button>
<button class="btn btn-secondary">Details <span class="-va-0.05em">▼</span></button>
```

---

### Table cells

* On a table cell, `va-top`, `va-middle` and `va-bottom` place the content inside the cell.

<div class="card p-3">
<table>
  <tr>
    <td class="ws-pre">Line 1
Line 2
Line 3</td>
    <td class="va-top">top</td>
    <td class="va-middle">middle</td>
    <td class="va-bottom">bottom</td>
  </tr>
</table>
</div>

```html
<td class="va-top">top</td>
<td class="va-middle">middle</td>
<td class="va-bottom">bottom</td>
```
