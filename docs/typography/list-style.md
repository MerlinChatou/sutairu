# List Style

List style utilities control the marker and its position on list items.

| Class          | CSS                            |
| -------------- | ------------------------------ |
| `list-none`    | `list-style-type: none`        |
| `list-disc`    | `list-style-type: disc`        |
| `list-decimal` | `list-style-type: decimal`     |
| `list-inside`  | `list-style-position: inside`  |
| `list-outside` | `list-style-position: outside` |

Example:

<div class="card p-3 w-fit d-flex gap-4">
  <ul class="list-disc pl-4">
    <li>Disc</li>
    <li>Outside</li>
  </ul>
  <ol class="list-decimal list-inside">
    <li>Decimal</li>
    <li>Inside</li>
  </ol>
</div>

```html
<ul class="list-disc">...</ul>
<ol class="list-decimal list-inside">...</ol>
```

Safari stops announcing a list to screen readers when its markers are hidden. Add `role="list"` to a `<ul class="list-none">` to keep it announced.
