/**
 * Utility for justify-items.
 * Aligns grid items along the inline axis, inside their cell.
 */
const justifyItemsMap = {
  start: "start",
  end: "end",
  "flex-start": "flex-start",
  "flex-end": "flex-end",
  "self-start": "self-start",
  "self-end": "self-end",
  center: "center",
  baseline: "baseline",
  stretch: "stretch",
};

export const patterns = [
  {
    // Matches: ji-center, !ji-start
    test: new RegExp(`^(!?)ji-(${Object.keys(justifyItemsMap).join("|")})$`),
    parse: (match) => {
      const [util, important, key] = match;
      return {
        isImportant: important === "!",
        rules: [
          {
            selector: util,
            declarations: [{ "justify-items": justifyItemsMap[key] }],
          },
        ],
      };
    },
  },
];
