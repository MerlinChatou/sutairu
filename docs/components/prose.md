# Prose

`.prose` styles HTML you don't write by hand, such as Markdown output, CMS fields or sanitized HTML. One class on the parent gives its paragraphs, lists, images, figures, code blocks, blockquotes, tables and rules a consistent vertical rhythm.

| Class       | Font size  |
| ----------- | ---------- |
| `prose`     | `1rem`     |
| `prose-sm`  | `0.875rem` |
| `prose-lg`  | `1.125rem` |
| `prose-xl`  | `1.25rem`  |

The size classes go next to `prose` and scale the spacing with the text. They work with variants: `prose prose-sm md:prose-lg`.

Example:

<div class="card p-3 max-w-md">
  <div class="prose">
    <p>Sutairu writes only the CSS your classes need.</p>
    <ul>
      <li>Utilities</li>
      <li>Components</li>
      <li>Icons</li>
    </ul>
    <blockquote><p>No build step, no configuration.</p></blockquote>
    <p>Add <code>prose</code> to the parent and the content is styled.</p>
  </div>
</div>

```html
<article class="prose md:prose-lg">
  <!-- generated HTML -->
</article>
```

## Opting out

Add `not-prose` to a block inside `.prose` to leave it and everything in it unstyled.

<div class="card p-3 max-w-md">
  <div class="prose">
    <p>Styled paragraph.</p>
    <div class="not-prose">
      <ul>
        <li>This list keeps the page's own styles.</li>
      </ul>
    </div>
  </div>
</div>

```html
<div class="prose">
  <p>Styled paragraph.</p>
  <div class="not-prose">
    <ul><li>Left alone</li></ul>
  </div>
</div>
```

## Overriding

Prose rules sit in `@layer components`, so a utility on a child always wins: `<p class="mb-0">` removes that paragraph's margin.

The values are CSS variables. Each theme can set them, and you can set them on any parent:

| Variable                   | Default                      |
| -------------------------- | ---------------------------- |
| `--su-prose-fs`            | `1rem`                       |
| `--su-prose-lh`            | `var(--su-lh-base)`          |
| `--su-prose-gap`           | `1em`                        |
| `--su-prose-hr-gap`        | `2em`                        |
| `--su-prose-list-indent`   | `1.5em`                      |
| `--su-prose-list-gap`      | `0.25em`                     |
| `--su-prose-img-radius`    | `0`                          |
| `--su-prose-caption-color` | body color at 75% opacity    |
