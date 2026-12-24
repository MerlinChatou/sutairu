/**
 * Utility for Button/Input Groups and Layout Containers.
 * Handles structural merging of borders and radii.
 */
export const rules = {
  "input-group": {
    rules: [
      {
        /* Base */
        selector: "input-group",
        declarations: [
          { "display": "flex" }, 
          { "align-items": "stretch" }, 
          { "justify-content": "center" },
          { "width": "100%" },
          { "border-radius": "var(--su-input-border-radius)" },
          { "border-color": "var(--su-input-border-color)" },
          { "border-radius": "var(--su-input-border-radius)" },
          { "border-width": "var(--su-input-border-width)" },
          { "border-style": "solid" },
        ],
      },
      {
        selector: "input-group",
        suffix: " > :is(span, .btn)",
        declarations: [
          /* Same vertical padding as .input, so a group of buttons only keeps the height of an input */
          { "padding": "0.25rem 0.5rem" },
          { "white-space": "nowrap" },
          { "align-content": "center" },          
        ],
      },
      {
        selector: "input-group",
        /* .btn also covers links styled as buttons (<a class="btn">) */
        suffix: " > :is(span, .input, button, .btn)",
        declarations: [          
          { "border-width": "0" },
          { "border-radius": "0" },
          { "margin": "0" },
          
        ],
      },
      {
        selector: "input-group",
        suffix: ":not(.r-pill) > *:first-child",
        declarations: [          
          { "border-top-left-radius": "var(--su-input-border-radius)" },
          { "border-bottom-left-radius": "var(--su-input-border-radius)" },
        ],
      },
      {
        selector: "input-group",
        suffix: ":not(.r-pill) > *:last-child",
        declarations: [          
          { "border-top-right-radius": "var(--su-input-border-radius)" },
          { "border-bottom-right-radius": "var(--su-input-border-radius)" },
        ],
      },

      {
        selector: "input-group",
        /* One separator per gap: only the left border, so two neighbours never add up to a double line.
           Same specificity as the border reset above, and comes after it. */
        suffix: " > :not(:first-child)",
        declarations: [
          { "border-left-width": "var(--su-input-border-width)" },
        ],
      },

      {
        selector: "input-group",
        suffix: ".r-pill > *:first-child",
        declarations: [          
          { "border-top-left-radius": "9999px" },
          { "border-bottom-left-radius": "9999px" },
        ],
      },
      {
        selector: "input-group",
        suffix: ".r-pill > *:last-child",
        declarations: [          
          { "border-top-right-radius": "9999px" },
          { "border-bottom-right-radius": "9999px" },
        ],
      },

            {
        selector: "input-group",
        suffix: ".valid",
        declarations: [          
          { "border-color": "var(--su-input-border-valid)" },
        ],
      },
      {
        selector: "input-group",
        suffix: ".invalid",
        declarations: [          
          { "border-color": "var(--su-input-border-invalid)" },
        ],
      },
    ],
  },
}
