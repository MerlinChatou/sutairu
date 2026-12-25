/**
 * Prose Component
 * Styles HTML the author does not write by hand (markdown output, CMS fields,
 * sanitized HTML) from one class on the parent: vertical rhythm, lists,
 * images, figures, code blocks, blockquotes, tables and rules.
 *
 * - Inner selectors are ".prose :where(…)", specificity (0,1,0). The rules sit
 *   in @layer components, so a utility placed on a child (e.g. <p class="mb-0">)
 *   always wins through the layer order, whatever its specificity.
 * - Add .not-prose to a block inside .prose to opt it out.
 * - Values are --su-prose-* variables whose defaults live in
 *   src/base/theme-defaults.css and derive from the palette, so dark mode
 *   follows each theme with no dark rules here.
 * - Size modifiers (prose-sm, prose-lg, prose-xl) only set --su-prose-fs; the
 *   spacing is in em, so it scales with it. They compose with variants:
 *   "prose prose-sm md:prose-lg".
 */

// Elements inside a .not-prose block are left alone
const EXCLUDE = ":not(:where(.not-prose, .not-prose *))";

/** One rule on descendants of .prose matching `inner` (a selector list). */
const inner = (selectorList, declarations) => ({
  selector: "prose",
  suffix: ` :where(${selectorList})${EXCLUDE}`,
  declarations: [declarations],
});

/** A size modifier: only changes the font size; spacing scales in em. */
const size = (name, fontSize) => ({
  [name]: {
    rules: [{ selector: name, declarations: [{ "--su-prose-fs": fontSize }] }],
  },
});

export const rules = {
  prose: {
    rules: [
      {
        // 1. Container
        selector: "prose",
        declarations: [{
          "font-size": "var(--su-prose-fs)",
          "line-height": "var(--su-prose-lh)",
          "overflow-wrap": "break-word",
        }],
      },

      // 2. Vertical rhythm: blocks get a bottom margin only
      inner("p, ul, ol, dl, pre, blockquote, table, figure", {
        "margin-block": "0 var(--su-prose-gap)",
      }),
      inner("hr", { "margin-block": "var(--su-prose-hr-gap)" }),

      // 3. Lists
      inner("ul", { "list-style": "disc" }),
      inner("ol", { "list-style": "decimal" }),
      inner("ul, ol", { "padding-inline-start": "var(--su-prose-list-indent)" }),
      inner("li", { "margin-block": "var(--su-prose-list-gap)" }),
      inner("li > ul, li > ol", { "margin-block": "var(--su-prose-list-gap) 0" }),
      // Loose lists wrap each item in <p>
      inner("li > p", { "margin-block": "var(--su-prose-list-gap)" }),
      inner("dt", { "font-weight": "600" }),
      inner("dd", { "margin-inline-start": "var(--su-prose-list-indent)" }),

      // 4. Images and figures
      inner("img, video", {
        "max-width": "100%",
        "height": "auto",
        "border-radius": "var(--su-prose-img-radius)",
      }),
      inner("figcaption", {
        "margin-top": "0.5em",
        "font-size": "0.875em",
        "color": "var(--su-prose-caption-color)",
      }),

      // 5. Code blocks: the rhythm is on <pre>, not on its <code>
      inner("pre", { "overflow-x": "auto" }),
      inner("pre > code", { "margin-block": "0" }),

      // 6. Blockquotes keep base.css styling; trim the last child's margin
      inner("blockquote > :last-child", { "margin-bottom": "0" }),

      // 7. Tables
      // base.css sets a line height on tables: follow the prose one instead
      inner("table", { "width": "100%", "line-height": "inherit" }),
      inner("th", { "text-align": "start", "font-weight": "600" }),

      // 8. No outer margin on the first and last blocks (after the rules above)
      {
        selector: "prose",
        suffix: " > :first-child",
        declarations: [{ "margin-top": "0" }],
      },
      {
        selector: "prose",
        suffix: " > :last-child",
        declarations: [{ "margin-bottom": "0" }],
      },
    ],
  },
  ...size("prose-sm", "0.875rem"),
  ...size("prose-lg", "1.125rem"),
  ...size("prose-xl", "1.25rem"),
};
