# Toasts

Short notifications that appear over the page and go away on their own. A toast has a type, a title, an optional text and a close cross. Everything else (icon, avatar, actions, progress bar) is your own markup, styled with utilities.

Toasts work in three ways, all with the same classes:

| Level | You write | You get |
| --- | --- | --- |
| Pure HTML | the toast markup | styling, type colour, stacking |
| `Toast.init()` | the same markup and one line of JS | close buttons, `data-duration` timers |
| `Toaster` | one `<template>` and `toaster.show()` | toasts made on demand, timers paused on hover, screen reader announcements |


## Structure

<div class="toast" data-type="success">
  <i class="icon i-check"></i>
  <div>
    <p class="title">Changes saved</p>
    <p class="content">Workspace theme and typography tokens are now live.</p>
  </div>
  <button class="btn-close" aria-label="Close"></button>
</div>

```html
<div class="toast" data-type="success">
  <i class="icon i-check"></i>
  <div>
    <p class="title">Changes saved</p>
    <p class="content">Workspace theme and typography tokens are now live.</p>
  </div>
  <button class="btn-close" aria-label="Close"></button>
</div>
```

* **`toast`**: the container. A flex row that follows the order of the markup: move a child in the HTML and it moves on screen.
* **`title`** and **`content`**: the title and the text. Both are cut after two lines. The element holding them takes the remaining width, and needs no class.
* **`btn-close`**: the close cross.
* **`.icon`**, a `.stack` of icons, or a `.loader`: the icon takes the type colour and is centred on the first line of text.

Leave out the text for a toast with a title only, or the icon for a toast with text only.

<div class="toast">
  <div>
    <p class="title">Icon on the right</p>
    <p class="content">Only the order of the markup changed.</p>
  </div>
  <i class="icon i-bell"></i>
  <button class="btn-close" aria-label="Close"></button>
</div>


## Types

`data-type` sets the colour of the icon and of a `<progress>` bar. Each theme gives the colours.

| `data-type` | Used for |
| --- | --- |
| `primary` | loading, app events |
| `success` | a finished action |
| `danger` | an error |
| `warning` | something to check |
| `info` | system information |
| `neutral` | the default, when there is no `data-type` |

A custom type such as `data-type="upload"` works too (the toaster uses it to pick the parts of its template). It stays neutral until you give it a colour:

```css
.toast[data-type="upload"] { --su-toast-accent: var(--su-purple); }
```

Sutairu icons stack, so a circled or boxed icon needs no new drawing:

<div class="toast" data-type="danger">
  <div class="stack">
    <i class="icon i-circle-solid"></i>
    <i class="icon i-times-solid text-white fs-0.6em"></i>
  </div>
  <div>
    <p class="title">Payment failed</p>
    <p class="content">Card ending in 4242 was declined. Update billing or try again.</p>
    <div class="d-flex gap-0.5rem mt-0.5rem">
      <button class="btn btn-danger">Retry</button>
    </div>
  </div>
  <button class="btn-close" aria-label="Close"></button>
</div>

```html
<div class="toast" data-type="danger">
  <div class="stack">
    <i class="icon i-circle-solid"></i>
    <i class="icon i-times-solid text-white fs-0.6em"></i>
  </div>
  <div>
    <p class="title">Payment failed</p>
    <p class="content">Card ending in 4242 was declined. Update billing or try again.</p>
    <div class="d-flex gap-0.5rem mt-0.5rem">
      <button class="btn btn-danger">Retry</button>
    </div>
  </div>
  <button class="btn-close" aria-label="Close"></button>
</div>
```

<div class="toast" data-type="warning">
  <div class="stack">
    <i class="icon i-equilateral-solid"></i>
    <i class="icon i-warning-solid text-white fs-0.6em"></i>
  </div>
  <div>
    <p class="title">Storage almost full</p>
    <p class="content">9.2 GB of 10 GB used. Archive old exports to avoid upload blocks, or upgrade your plan to get more space for the whole team.</p>
  </div>
  <button class="btn-close" aria-label="Close"></button>
</div>

<div class="toast" data-type="primary">
  <span class="loader"></span>
  <div>
    <p class="title">Exporting tokens…</p>
    <p class="content">Building CSS variables (14 of 20 files).</p>
    <progress class="w-100% mt-0.5rem" value="70" max="100"></progress>
  </div>
  <button class="btn-close" aria-label="Close"></button>
</div>


## Customizing

The toast rules are in the components layer, so utilities on the toast or on its children win without `!`:

```html
<div class="toast r-0 b-0" data-type="info">
  <i class="icon i-info-solid text-pink-500"></i>
  …
</div>
```

To change toasts for a whole theme, edit the `--su-toast-*` variables of `themes/<name>/toast.css`. To change one toast, set them on it: `style="--su-toast-accent: hotpink"`.


## Toaster

The toaster stacks toasts. It is fixed but has no position of its own: place it with utilities.

| Position | Classes |
| --- | --- |
| Bottom right | `toaster bottom-1rem right-1rem` |
| Bottom center | `toaster bottom-1rem left-middle` |
| Bottom left | `toaster bottom-1rem left-1rem` |
| Top right | `toaster toaster-top top-1rem right-1rem` |
| Top center | `toaster toaster-top top-1rem left-middle` |
| Top left | `toaster toaster-top top-1rem left-1rem` |

* **`toaster`**: a column of toasts, the newest one at the bottom.
* **`toaster-top`**: for a toaster at the top of the screen. The newest toast is at the top, and toasts slide in from above.
* **`toaster-stack`**: collapses the toasts. The two previous ones shrink to strips behind the newest one, and the stack opens on hover or keyboard focus. `--su-toaster-peek` sets how much of the second toast shows, `--su-toaster-peek-2` how much of the third one shows behind it, and `--su-toaster-duration` how long opening and closing take. The animation needs no JS. It uses `interpolate-size`, so browsers that don't support it yet open and close the stack without animation.

Add `pos-static` to keep a toaster in the flow of the page:

<div class="toaster toaster-stack pos-static">
  <div class="toast" data-type="info">
    <i class="icon i-info-solid"></i>
    <div><p class="title">Snapshot queued</p></div>
    <button class="btn-close" aria-label="Close"></button>
  </div>
  <div class="toast" data-type="warning">
    <i class="icon i-warning-solid"></i>
    <div><p class="title">Rate limit at 85%</p></div>
    <button class="btn-close" aria-label="Close"></button>
  </div>
  <div class="toast" data-type="success">
    <i class="icon i-check"></i>
    <div>
      <p class="title">Tokens published</p>
      <p class="content">Release v1.6.1 is now available.</p>
    </div>
    <button class="btn-close" aria-label="Close"></button>
  </div>
</div>

```html
<div class="toaster toaster-stack bottom-1rem right-1rem">
  <div class="toast" data-type="info">…</div>
  <div class="toast" data-type="warning">…</div>
  <div class="toast" data-type="success">…</div>
</div>
```


## JavaScript

### Getting Started

Both classes come from the package:

```javascript
import { Toast, Toaster } from "@merlin-chatou/sutairu";
```

* **`Toast`** is enough for toasts already written in the page: call `Toast.init()`.
* **`Toaster`** builds toasts from a template. Creating one calls `Toast.init()` for you, so import `Toast` only to use its methods directly (`Toast.getOrCreate()`, for example).

> ⚠️ **Important:** call `Toast.init()` or `new Toaster()` once the DOM is ready, at the bottom of the `<body>` or in a `DOMContentLoaded` listener.

### Toasts already in the page

`Toast.init()` makes every `.btn-close` and `[data-dismiss]` close its toast, and starts the timer of the toasts that have a `data-duration` (in milliseconds).

```javascript
import { Toast } from "@merlin-chatou/sutairu";

Toast.init();
```

```html
<div class="toast" data-type="success" data-duration="4000">…</div>
```

### Toasts made on demand

Put a `<template>` in the toaster. It holds the toast every type shares. The parts written for one type only carry a `data-type`: the toaster keeps those that match and removes the others.

```html
<div class="toaster bottom-1rem right-1rem" id="toaster">
  <template>
    <div class="toast">
      <i data-type="success" class="icon i-check"></i>
      <i data-type="danger" class="icon i-times-solid"></i>
      <i data-type="info" class="icon i-info-solid"></i>
      <div>
        <p class="title"></p>
        <p class="content"></p>
        <div data-type="danger" class="d-flex gap-0.5rem mt-0.5rem">
          <button data-action="retry" class="btn btn-danger">Retry</button>
        </div>
      </div>
      <button class="btn-close" aria-label="Close"></button>
    </div>
  </template>
</div>
```

```javascript
import { Toaster } from "@merlin-chatou/sutairu";

const toaster = new Toaster("#toaster");

toaster.show({ type: "success", title: "Changes saved" });

const toast = toaster.show({
  type: "danger",
  title: "Payment failed",
  content: "Card ending in 4242 was declined.",
  actions: { retry: (toast) => { pay(); toast.close(); } },
});
```

Because the classes are written in your HTML, Sutairu sees them and generates only the CSS of the types you use.

`show()` options:

| Option | Description |
| --- | --- |
| `type` | the `data-type` of the toast. Keeps the template parts with the same `data-type`. |
| `title`, `content` | set as plain text, never read as HTML. Left empty, the element is removed. |
| `duration` | milliseconds before the toast closes; `0` keeps it until it is closed. Default: 5000, or 0 when the toast holds a button or a link, which a keyboard user could not reach in time. |
| `actions` | functions called by the `[data-action]` buttons of the same name, with the toast and the click event. |
| `template` | another `<template>` (element or selector), for a toast that looks different. |

`show()` returns the toast. Its element is `toast.el`, to add anything else:

```javascript
const upload = toaster.show({ type: "primary", title: "report.pdf", template: "#toast-upload", duration: 0 });
upload.el.querySelector("progress").value = 40;
```

`new Toaster(element, options)` takes `template` (default: the toaster's own `<template>`) and `max`, the number of toasts kept at once (default: `data-max`, else 5). The oldest one closes beyond it. `toaster.closeAll()` closes every toast.

### Toast methods

| Method | Description |
| --- | --- |
| `show(parent?)` | Appends the toast to `parent` if it is not in the page yet, and starts its timer. Resolves when the entry animation ends. |
| `close()` | Plays the exit animation, then removes the toast. Resolves once it is removed. |
| `pause()`, `resume()` | Holds and restarts the timer. |
| `Toast.getOrCreate(element)` | The toast of an element, created if needed. |

Timers stop while the pointer is over the toaster, while a toast has keyboard focus and while the page is hidden.

### Events

Dispatched on the toast element. They bubble, and `event.detail.toast` is the toast.

| Event | When |
| --- | --- |
| `onToastShow` | `show()` is called. |
| `onToastShown` | The entry animation has ended. |
| `onToastClose` | `close()` is called. Call `event.preventDefault()` to keep the toast. |
| `onToastClosed` | The exit animation has ended, just before the toast is removed. |

```javascript
document.addEventListener("onToastClosed", (event) => console.log(event.detail.toast.el));
```


## Accessibility

* The toaster becomes a live region (`aria-live="polite"`, `role="region"`, `aria-label="Notifications"`), unless you set those attributes yourself. Screen readers only announce a live region that is already in the page, so write the toaster in your HTML.
* A `danger` toast made by the toaster gets `role="alert"` and interrupts the screen reader; the others get `role="status"`.
* Give each `btn-close` an `aria-label`.
* With reduced motion turned on in the system, toasts appear and go without animation.
