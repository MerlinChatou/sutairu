# Overflow Wrap

Overflow wrap utilities let long unbroken strings, such as URLs, file names or hashes, wrap instead of overflowing their container.

| Class         | CSS                          | Description                                                                         |
| ------------- | ---------------------------- | ----------------------------------------------------------------------------------- |
| `ow-normal`   | `overflow-wrap: normal;`     | Breaks lines only at normal word boundaries.                                        |
| `ow-break`    | `overflow-wrap: break-word;` | Breaks a word only when it would overflow.                                          |
| `ow-anywhere` | `overflow-wrap: anywhere;`   | Same as `ow-break`, and also lets a flex or grid item shrink below its longest word. |

Use `ow-anywhere` when the text sits in a flex or grid item that should not grow to fit it.

## Usage

<div class="card max-w-xs p-3 d-flex fd-col gap-3">
  <div class="b-1 b-gray/20 p-2 r-2">
    <code class="fs-xs fw-bold">ow-normal</code>
    <p class="ow-normal fs-sm mt-1">https://example.com/very-long-unbroken-string-that-will-overflow</p>
  </div>
  <div class="b-1 b-gray/20 p-2 r-2">
    <code class="fs-xs fw-bold">ow-break</code>
    <p class="ow-break fs-sm mt-1">https://example.com/very-long-unbroken-string-that-will-overflow</p>
  </div>
</div>

```html
<p class="ow-normal">https://example.com/very-long-unbroken-string-that-will-overflow</p>
<p class="ow-break">https://example.com/very-long-unbroken-string-that-will-overflow</p>
```
