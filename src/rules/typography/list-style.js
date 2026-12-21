/**
 * Utility for list-style-type and list-style-position.
 * Controls the marker of list items (<ul>, <ol>, display: list-item).
 *
 * Note: Safari stops announcing a list to screen readers once its markers
 * are hidden. Add role="list" on a <ul class="list-none"> to keep it announced.
 */

const typeMap = {
  none: "none",
  disc: "disc",
  decimal: "decimal",
};

const positionMap = {
  inside: "inside",
  outside: "outside",
};

export const patterns = [
  {
    /**
     * Matches:
     * - list-none, !list-disc, md:list-decimal
     *
     * Group 1: (!?)                   -> Important flag
     * Prefix:  list-                  -> Utility prefix
     * Group 2: (none|disc|decimal)    -> list-style-type keys
     */
    test: new RegExp(`^(!?)list-(${Object.keys(typeMap).join("|")})$`),
    parse: (match) => {
      const [util, important, key] = match;

      return {
        isImportant: important === "!",
        rules: [
          {
            selector: util,
            declarations: [{ "list-style-type": typeMap[key] }],
          },
        ],
      };
    },
  },
  {
    /**
     * Matches:
     * - list-inside, !list-outside
     *
     * Group 1: (!?)                -> Important flag
     * Prefix:  list-               -> Utility prefix
     * Group 2: (inside|outside)    -> list-style-position keys
     */
    test: new RegExp(`^(!?)list-(${Object.keys(positionMap).join("|")})$`),
    parse: (match) => {
      const [util, important, key] = match;

      return {
        isImportant: important === "!",
        rules: [
          {
            selector: util,
            declarations: [{ "list-style-position": positionMap[key] }],
          },
        ],
      };
    },
  },
];
