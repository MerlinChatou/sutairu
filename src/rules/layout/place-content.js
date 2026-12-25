/**
 * Utility for place-content.
 * Sets align-content and justify-content together.
 */
const placeContentMap = {
  start: "start",
  end: "end",
  "flex-start": "flex-start",
  "flex-end": "flex-end",
  center: "center",
  between: "space-between",
  around: "space-around",
  evenly: "space-evenly",
  stretch: "stretch",
};

export const patterns = [
  {
    // Matches: pc-center, !pc-between
    test: new RegExp(`^(!?)pc-(${Object.keys(placeContentMap).join("|")})$`),
    parse: (match) => {
      const [util, important, key] = match;
      return {
        isImportant: important === "!",
        rules: [
          {
            selector: util,
            declarations: [{ "place-content": placeContentMap[key] }],
          },
        ],
      };
    },
  },
];
