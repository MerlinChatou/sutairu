/**
 * Toast Component Utility
 *
 * A flex row that follows the DOM order, so moving a child in the markup moves it on screen:
 *
 *   <div class="toast" data-type="success">
 *     <i class="icon i-check"></i>          media: .icon, .stack, .loader, <img>…
 *     <div>                                 grows: the child holding .title / .content
 *       <p class="title">…</p>
 *       <p class="content">…</p>
 *     </div>
 *     <button class="btn-close"></button>
 *   </div>
 *
 * data-type only switches --su-toast-accent, which colours the icon and the progress bar.
 * Every value comes from the theme (themes/<name>/toast.css).
 */

// One accent per type, same names as the button colours
const types = ["primary", "success", "danger", "warning", "info", "neutral"];

export const rules = {
  toast: {
    rules: [
      {
        // 1. Container
        selector: "toast",
        declarations: [
          { "--su-toast-accent": "var(--su-toast-neutral)" },
          { position: "relative" },
          { display: "flex" },
          { "align-items": "flex-start" },
          { gap: "var(--su-toast-gap)" },
          { "box-sizing": "border-box" },
          { width: "100%" },
          { "max-width": "var(--su-toast-max-width)" },
          { padding: "var(--su-toast-padding)" },
          { color: "var(--su-toast-text)" },
          { "background-color": "var(--su-toast-bg)" },
          { "border-width": "var(--su-toast-border-width)" },
          { "border-style": "solid" },
          { "border-color": "var(--su-toast-border-color)" },
          { "border-radius": "var(--su-toast-radius)" },
          { "box-shadow": "var(--su-toast-shadow)" },
          { "font-size": "var(--su-toast-fs)" },
          { "line-height": "var(--su-toast-lh)" },
          { "pointer-events": "auto" },
          { "animation-name": "var(--su-toast-animation)" },
          { "animation-duration": "var(--su-toast-duration-in)" },
          { "animation-timing-function": "ease-out" },
        ],
      },
      {
        // 2. Closing (set by Toast.js). A new animation name, so it starts
        selector: "toast",
        suffix: "[data-closing]",
        declarations: [
          { "animation-name": "var(--su-toast-animation-out)" },
          { "animation-duration": "var(--su-toast-duration-out)" },
          { "animation-fill-mode": "forwards" },
          { "animation-timing-function": "ease-in" },
          { "pointer-events": "none" },
        ],
      },
      // 3. One accent per type
      ...types.map((type) => ({
        selector: "toast",
        suffix: `[data-type="${type}"]`,
        declarations: [{ "--su-toast-accent": `var(--su-toast-${type})` }],
      })),
      {
        // 4. Children keep their size…
        selector: "toast",
        suffix: " > *",
        declarations: [{ flex: "none" }],
      },
      {
        // 5. …except the one holding the text, which takes the remaining width
        selector: "toast",
        suffix: " > :has(> .title, > .content)",
        declarations: [{ flex: "1 1 0" }, { "min-width": "0" }],
      },
      {
        // 6. Icon (or stacked icons): accent colour, vertically centred on the first line
        selector: "toast",
        suffix: " > :is(.icon, .stack)",
        declarations: [
          { color: "var(--su-toast-accent)" },
          { "font-size": "var(--su-toast-icon-size)" },
          { "margin-block": "calc((var(--su-toast-lh) * var(--su-toast-fs) - var(--su-toast-icon-size)) / 2)" },
        ],
      },
      {
        selector: "toast",
        suffix: " > .loader",
        declarations: [
          { color: "var(--su-toast-accent)" },
          { height: "var(--su-toast-icon-size)" },
          { "margin-block": "calc((var(--su-toast-lh) * var(--su-toast-fs) - var(--su-toast-icon-size)) / 2)" },
        ],
      },
      {
        // 7. Title and content: cut after N lines
        selector: "toast",
        suffix: " :is(.title, .content)",
        declarations: [
          { margin: "0" },
          { display: "-webkit-box" },
          { "-webkit-box-orient": "vertical" },
          { overflow: "hidden" },
          { "overflow-wrap": "anywhere" },
        ],
      },
      {
        selector: "toast",
        suffix: " .title",
        declarations: [
          { color: "var(--su-toast-title-color)" },
          { "font-weight": "var(--su-toast-title-fw)" },
          { "-webkit-line-clamp": "var(--su-toast-title-lines)" },
          { "line-clamp": "var(--su-toast-title-lines)" },
        ],
      },
      {
        selector: "toast",
        suffix: " .content",
        declarations: [
          { "-webkit-line-clamp": "var(--su-toast-content-lines)" },
          { "line-clamp": "var(--su-toast-content-lines)" },
        ],
      },
      {
        // 8. Close cross: compact, aligned on the first line
        selector: "toast",
        suffix: " > .btn-close",
        declarations: [
          { padding: "0" },
          { width: "calc(var(--su-toast-lh) * var(--su-toast-fs))" },
          // The cross is 1.5em tall: about 0.8rem with the default 0.875rem text
          { "font-size": "0.6em" },
          { "margin-inline-end": "calc(var(--su-toast-padding) * -0.25)" },
        ],
      },
      {
        // 9. Progress bar follows the accent
        selector: "toast",
        suffix: " progress",
        declarations: [{ "accent-color": "var(--su-toast-accent)" }],
      },
    ],
  },
};
