/**
 * Flex Base Definitions
 * Defines shorthand and atomic flexbox utilities.
 */
const baseRules = {
  // Flex Display + Direction (Combined)
  "flex-row": { display: "flex", "flex-direction": "row" },
  "flex-col": { display: "flex", "flex-direction": "column" },
  "flex-x":   { display: "flex", "flex-direction": "row" },
  "flex-y":   { display: "flex", "flex-direction": "column" },
  
  // Atomic Flex Direction (fd-)
  "fd-row":     { "flex-direction": "row" },
  "fd-col":     { "flex-direction": "column" },
  "fd-row-rev": { "flex-direction": "row-reverse" },
  "fd-col-rev": { "flex-direction": "column-reverse" },

  // Flex Wrap (fw-)
  "fw-wrap":     { "flex-wrap": "wrap" },
  "fw-nowrap":   { "flex-wrap": "nowrap" },
  "fw-wrap-rev": { "flex-wrap": "wrap-reverse" },
};

/**
 * Flex Utility Registry
 * Transforms base definitions into structured standard and important variants.
 */
export const rules = Object.entries(baseRules).reduce((acc, [key, props]) => {
  const baseConfig = {
    identifier: ".",
    rules: [
      {
        selector: key,
        // The properties object is wrapped in an array for the generator
        declarations: [props],
      },
    ],
  };

  // 1. Standard version: .flex-row
  acc[key] = {
    ...baseConfig,
    isImportant: false,
  };

  // 2. Important version: .!flex-row
  acc[`!${key}`] = {
    ...baseConfig,
    isImportant: true,
    rules: baseConfig.rules.map((rule) => ({
      ...rule,
      selector: `!${rule.selector}`,
    })),
  };

  return acc;
}, {});

/**
 * Flex Shorthand Values
 * Maps keyword keys to the `flex` shorthand.
 */
const flexKeywords = {
  auto: "1 1 auto",
  initial: "0 1 auto",
  none: "none",
};

export const patterns = [
  {
    /**
     * Matches:
     *   flex-1        -> flex: 1 1 0%   (grow, shrink, ignore content size)
     *   !flex-2       -> flex: 2 1 0%   (same as `flex: 2`)
     *   flex-auto     -> flex: 1 1 auto (grow/shrink from content size)
     *   flex-initial  -> flex: 0 1 auto (shrink only, the CSS default)
     *   flex-none     -> flex: none     (rigid)
     *
     * Group 1: (!?)                       -> Important flag
     * Group 2: (\d+|auto|initial|none)    -> Grow factor or keyword
     *
     * flex-row / flex-col / flex-x / flex-y are static rules above and are
     * resolved before this pattern.
     */
    test: new RegExp(`^(!?)flex-(\\d+|${Object.keys(flexKeywords).join("|")})$`),
    parse: (match) => {
      const [util, important, key] = match;
      const value = Object.hasOwn(flexKeywords, key) ? flexKeywords[key] : `${key} 1 0%`;

      return {
        isImportant: important === "!",
        rules: [
          {
            selector: util,
            declarations: [{ flex: value }],
          },
        ],
      };
    },
  },
];
