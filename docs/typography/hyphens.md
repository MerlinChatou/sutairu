# Hyphens

Hyphens utilities control whether the browser may split a word with a hyphen when it reaches the end of a line.

They map directly to the CSS `hyphens` property. They matter most with justified text (`text-justify`) in a narrow column: when a long word cannot fit on a line, it wraps whole to the next one and the browser stretches the gaps between the remaining words. Letting it split the word keeps the spacing even.

## Class Reference

| Class       | CSS                 | Description                                                                                          |
| ----------- | ------------------- | ---------------------------------------------------------------------------------------------------- |
| `hy-none`   | `hyphens: none;`    | Words are never split, not even at a soft hyphen (`&shy;`).                                           |
| `hy-manual` | `hyphens: manual;`  | Default. Words are split only at a soft hyphen (`&shy;`) or at a hyphen already in the word.          |
| `hy-auto`   | `hyphens: auto;`    | The browser decides where to split, using the hyphenation dictionary of the element's language.      |

Every class supports the `!` important flag (`!hy-auto`) and all variants (`md:hy-none`, `lg:hy-auto`).

## Behavior Overview

### `hy-auto` needs a language

* The browser picks its dictionary from the `lang` attribute of the element or of an ancestor, usually `<html lang="fr">`.
* Without a `lang`, or for a language the browser has no dictionary for, `hy-auto` does nothing: words simply don't split, as with `hy-manual`.
* Each language splits differently, so a page mixing languages should set `lang` on each block.

### Justified text in a narrow box

The two paragraphs below have the same classes. Each one is split with the rules of its own language.

<div class="card max-w-16rem p-3 d-flex fd-col gap-3">
  <p lang="fr" class="text-justify hy-auto fs-sm">
    L'anticonstitutionnellement célèbre documentation typographique recommande systématiquement l'hyphénation automatique des paragraphes justifiés.
  </p>
  <p lang="en" class="text-justify hy-auto fs-sm">
    Internationalization requirements occasionally necessitate comprehensive typographical considerations for justified paragraphs.
  </p>
</div>

```html
<p lang="fr" class="text-justify hy-auto">
  L'anticonstitutionnellement célèbre documentation typographique…
</p>
<p lang="en" class="text-justify hy-auto">
  Internationalization requirements occasionally necessitate…
</p>
```

### Hyphenate on phones only

On a wide screen the lines are long enough to justify without splitting words. Add `md:hy-none` to turn hyphenation off from the `md` breakpoint up.

<div class="card max-w-16rem p-3">
  <p lang="en" class="text-justify hy-auto md:hy-none fs-sm">
    Internationalization requirements occasionally necessitate comprehensive typographical considerations.
  </p>
</div>

```html
<html lang="en">
  …
  <p class="text-justify hy-auto md:hy-none">
    Internationalization requirements occasionally necessitate…
  </p>
</html>
```

### Breaking at a precise place

To choose exactly where a word may break, put a soft hyphen (`&shy;`) in it. The hyphen is invisible unless the word is split there. It works with `hy-manual` (the default) and `hy-auto`, and is ignored by `hy-none`.

<div class="card max-w-16rem p-3 d-flex fd-col gap-3">
  <p class="hy-manual fs-sm">
    <code class="fs-xs fw-bold">hy-manual</code><br>
    Super&shy;cali&shy;fragi&shy;listic&shy;expi&shy;ali&shy;docious&shy;ness
  </p>
  <p class="hy-none fs-sm ow-anywhere">
    <code class="fs-xs fw-bold">hy-none</code><br>
    Super&shy;cali&shy;fragi&shy;listic&shy;expi&shy;ali&shy;docious&shy;ness
  </p>
</div>

```html
<p class="hy-manual">Super&shy;cali&shy;fragi&shy;listic&shy;expi&shy;ali&shy;docious&shy;ness</p>
<p class="hy-none">Super&shy;cali&shy;fragi&shy;listic&shy;expi&shy;ali&shy;docious&shy;ness</p>
```
