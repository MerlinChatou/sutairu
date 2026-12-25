# Pointer Events

Utilities for choosing whether an element reacts to the mouse, touch and pen, and, for SVG shapes, which part of the shape reacts.

## Core Utilities

| Utility Class | CSS Declaration | Effect |
| --- | --- | --- |
| `pe-auto` | `pointer-events: auto;` | Default behavior. |
| `pe-none` | `pointer-events: none;` | The element ignores the pointer: clicks and hovers go to what is behind it. |

`pe-none` also applies to the children, unless they set `pe-auto`. It does not stop the keyboard: a link or a button can still be focused and activated with it.

<div class="card w-fit flex-x p-3 gap-2">
<button class="btn btn-primary pe-auto">pe-auto</button>
<button class="btn btn-primary pe-none">pe-none</button>
</div>

```html
<button class="btn btn-primary pe-auto">pe-auto</button>
<button class="btn btn-primary pe-none">pe-none</button>
```

## SVG Shapes

These values only make a difference on SVG elements. The class names are lowercase with hyphens, even where the CSS value has capitals.

| Utility Class | CSS Declaration | The shape reacts on |
| --- | --- | --- |
| `pe-visible-painted` | `pointer-events: visiblePainted;` | Its fill and stroke, where they are painted. Same as `pe-auto`. |
| `pe-visible-fill` | `pointer-events: visibleFill;` | Its inside, even with `fill="none"`. |
| `pe-visible-stroke` | `pointer-events: visibleStroke;` | Its outline, even with `stroke="none"`. |
| `pe-visible` | `pointer-events: visible;` | Its inside and outline, painted or not. |
| `pe-painted` | `pointer-events: painted;` | Like `pe-visible-painted`, even when the shape is hidden with `v-hidden`. |
| `pe-fill` | `pointer-events: fill;` | Like `pe-visible-fill`, even when hidden. |
| `pe-stroke` | `pointer-events: stroke;` | Like `pe-visible-stroke`, even when hidden. |
| `pe-all` | `pointer-events: all;` | Like `pe-visible`, even when hidden. |

Move the pointer over each circle: the cursor changes where the shape reacts. The first circle has no fill, so only its outline reacts. The second reacts inside too.

<div class="card w-fit flex-x p-3 gap-4">
<svg class="w-80px h-80px" viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="8"><circle class="cur-pointer pe-visible-painted" cx="40" cy="40" r="32"/></svg>
<svg class="w-80px h-80px" viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="8"><circle class="cur-pointer pe-visible-fill" cx="40" cy="40" r="32"/></svg>
</div>

```html
<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="8">
  <circle class="cur-pointer pe-visible-painted" cx="40" cy="40" r="32"/>
</svg>
<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="8">
  <circle class="cur-pointer pe-visible-fill" cx="40" cy="40" r="32"/>
</svg>
```
