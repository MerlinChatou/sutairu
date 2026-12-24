/**
 * Toaster Component Utility
 *
 * The container that stacks toasts. It is fixed but has no default position:
 * place it with utilities (bottom-1rem right-1rem, top-1rem left-middle…),
 * or make it static to keep it in the flow.
 *
 * - toaster        column stack, newest toast (last child) nearest the bottom edge
 * - toaster-top    for a toaster at the top: newest toast nearest the top edge
 * - toaster-stack  collapsed: the 2 previous toasts shrink to strips tucked behind
 *                  the newest one (--su-toaster-peek and --su-toaster-peek-2 tall);
 *                  expands on hover and keyboard focus, animated, without JS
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
        // Height, padding and margin animate between the strip and the full toast.
        // interpolate-size lets height go to and from auto (Chromium for now;
        // other browsers switch without animation).
        selector: "toaster-stack",
        suffix: " > .toast",
        declarations: [
          { "interpolate-size": "allow-keywords" },
          {
            transition:
              "height var(--su-toaster-duration) ease, padding var(--su-toaster-duration) ease, margin var(--su-toaster-duration) ease, scale var(--su-toaster-duration) ease, opacity var(--su-toaster-duration) ease",
          },
        ],
      },
      {
        // Collapsed: the previous toasts shrink to strips…
        selector: "toaster-stack",
        suffix: ":not(:hover, :focus-within) > .toast:not(:last-child)",
        declarations: [{ "padding-block": "0" }, { overflow: "hidden" }],
      },
      {
        // …with their content hidden
        selector: "toaster-stack",
        suffix: ":not(:hover, :focus-within) > .toast:not(:last-child) > *",
        declarations: [{ visibility: "hidden" }],
      },
      {
        // 2nd toast: shows --su-toaster-peek, its rounded end tucked behind the newest one
        selector: "toaster-stack",
        suffix: ":not(:hover, :focus-within) > .toast:nth-last-child(2)",
        declarations: [
          { height: "calc(var(--su-toaster-peek) + var(--su-toast-radius))" },
          { scale: "0.95 1" },
        ],
      },
      {
        // 3rd toast: shows --su-toaster-peek-2 behind the 2nd one
        selector: "toaster-stack",
        suffix: ":not(:hover, :focus-within) > .toast:nth-last-child(3)",
        declarations: [
          { height: "calc(var(--su-toaster-peek-2) + var(--su-toast-radius))" },
          { scale: "0.9 1" },
        ],
      },
      {
        // Older ones: gone
        selector: "toaster-stack",
        suffix: ":not(:hover, :focus-within) > .toast:nth-last-child(n + 4)",
        declarations: [
          { height: "0" },
          { "border-width": "0" },
          { opacity: "0" },
          { "pointer-events": "none" },
        ],
      },
      {
        // Tuck under the next toast: cancel the gap and the rounded end
        // (the next toast is below at the bottom, above with toaster-top)
        selector: "toaster-stack",
        suffix: ":not(:hover, :focus-within) > .toast:not(:last-child)",
        declarations: [{ "margin-block-end": "calc(-1 * (var(--su-toast-radius) + var(--su-toaster-gap)))" }],
      },
      {
        selector: "toaster-stack",
        suffix: ".toaster-top:not(:hover, :focus-within) > .toast:not(:last-child)",
        declarations: [
          { "margin-block-end": "0" },
          { "margin-block-start": "calc(-1 * (var(--su-toast-radius) + var(--su-toaster-gap)))" },
        ],
      },
      {
        // The hidden older ones only cancel the gap
        selector: "toaster-stack",
        suffix: ":not(:hover, :focus-within) > .toast:nth-last-child(n + 4)",
        declarations: [{ "margin-block-end": "calc(-1 * var(--su-toaster-gap))" }],
      },
      {
        selector: "toaster-stack",
        suffix: ".toaster-top:not(:hover, :focus-within) > .toast:nth-last-child(n + 4)",
        declarations: [{ "margin-block-end": "0" }, { "margin-block-start": "calc(-1 * var(--su-toaster-gap))" }],
      },
    ],
  },
};
