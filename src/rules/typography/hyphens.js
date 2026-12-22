/**
 * Utility for hyphens
 * Controls whether the browser may split words with a hyphen at the end of a line.
 * `auto` uses the hyphenation dictionary of the element's `lang`.
 */

const hyphensMap = {
  none: "none",
  manual: "manual",
  auto: "auto",
};

export const patterns = [
  {
    /**
     * Matches:
     * - hy-none, hy-manual, hy-auto, !hy-auto
     *
     * Group 1: (!?)                 -> Important flag
     * Prefix:  hy-                  -> Utility prefix
     * Group 2: (none|manual|auto)   -> Hyphenation keys
     */
    test: new RegExp(`^(!?)hy-(${Object.keys(hyphensMap).join("|")})$`),
    parse: (match) => {
      const util = match[0];
      const isImportant = match[1] === "!";
      const key = match[2];
      const value = hyphensMap[key];

      return {
        isImportant,
        rules: [
          {
            selector: util,
            declarations: [
              {
                hyphens: value,
              },
            ],
          },
        ],
      };
    },
  },
];
