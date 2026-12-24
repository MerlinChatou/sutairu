/**
 * Toaster Component Utility
 *
 * The container that stacks toasts. It is fixed but has no default position:
 * place it with utilities (bottom-1rem right-1rem, top-1rem left-middle…),
 * or make it static to keep it in the flow.
 *
 * - toaster        column stack, newest toast (last child) nearest the bottom edge
 * - toaster-top    for a toaster at the top: newest toast nearest the top edge
 * - toaster-stack  collapsed: toasts overlap and the 2 previous ones peek out
 *                  (--su-toaster-peek behind the newest, --su-toaster-peek-2 behind that one)
 *                  behind the newest one; expands on hover and keyboard focus
 */

export const rules = {
  toaster: {
    rules: [
      {
        selector: "toaster",
        declarations: [
          { "--su-toaster-dir": "1" },
          { position: "fixed" },
          { "z-index": "var(--su-z-toast)" },
          { display: "flex" },
          { "flex-direction": "column" },
          { "align-items": "stretch" },
          { gap: "var(--su-toaster-gap)" },
          { "box-sizing": "border-box" },
          { width: "min(var(--su-toaster-width), 100vw - 2rem)" },
          { margin: "0" },
          { padding: "0" },
          // Only the toasts catch the pointer, not the empty area around them
          { "pointer-events": "none" },
        ],
      },
      {
        selector: "toaster",
        suffix: " > .toast",
        declarations: [{ "max-width": "none" }],
      },
    ],
  },

  "toaster-top": {
    rules: [
      {
        selector: "toaster-top",
        declarations: [{ "--su-toaster-dir": "-1" }, { "flex-direction": "column-reverse" }],
      },
    ],
  },

  "toaster-stack": {
    rules: [
      {
        // Every toast in the same grid cell, the newest (last) painted on top
        selector: "toaster-stack",
        suffix: ":not(:hover, :focus-within)",
        declarations: [{ display: "grid" }],
      },
      {
        selector: "toaster-stack",
        suffix: ":not(:hover, :focus-within) > .toast",
        declarations: [
          { "grid-area": "1 / 1" },
          { "align-self": "end" },
          // Scale from the edge that peeks out, so shrinking does not eat the peek
          { "transform-origin": "top center" },
        ],
      },
      {
        selector: "toaster-stack",
        suffix: ".toaster-top:not(:hover, :focus-within) > .toast",
        declarations: [{ "align-self": "start" }, { "transform-origin": "bottom center" }],
      },
      {
        // Previous toasts take the height of the newest one (measured by Toaster.js,
        // auto without JS), so only their edge shows
        selector: "toaster-stack",
        suffix: ":not(:hover, :focus-within) > .toast:not(:last-child)",
        declarations: [{ height: "var(--su-toaster-front-height, auto)" }, { overflow: "hidden" }],
      },
      {
        // …and hide their content
        selector: "toaster-stack",
        suffix: ":not(:hover, :focus-within) > .toast:not(:last-child) > *",
        declarations: [{ visibility: "hidden" }],
      },
      {
        selector: "toaster-stack",
        suffix: ":not(:hover, :focus-within) > .toast:nth-last-child(2)",
        declarations: [
          { translate: "0 calc(var(--su-toaster-dir) * var(--su-toaster-peek) * -1)" },
          { scale: "0.95" },
        ],
      },
      {
        selector: "toaster-stack",
        suffix: ":not(:hover, :focus-within) > .toast:nth-last-child(3)",
        declarations: [
          { translate: "0 calc(var(--su-toaster-dir) * (var(--su-toaster-peek) + var(--su-toaster-peek-2)) * -1)" },
          { scale: "0.9" },
        ],
      },
      {
        selector: "toaster-stack",
        suffix: ":not(:hover, :focus-within) > .toast:nth-last-child(n + 4)",
        declarations: [{ opacity: "0" }, { "pointer-events": "none" }],
      },
    ],
  },
};
