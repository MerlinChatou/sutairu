import { colorsList, convertToOklch, generateRegistry } from "../utils.js";


export const rules = generateRegistry({
  "ol-transparent": {
    rules: [
      {
        selector: "ol-transparent",
        declarations: [
          { "outline-color": "transparent" },
        ],
      },
    ]
  }
});

export const patterns = [
  {
    /**
     * Matches:
     * ol-blue, !ol-red-500, ol-green/50, !ol-primary-200/0.8
     * 
     * Group 1: (!?)       -> Importance
     * Group 2: (colors)   -> Base color name
     * Group 3: ([0-9]+)   -> Optional shade (e.g., 500)
     * Group 4: ([0-9.]+)  -> Optional transparency (e.g., 0.5 or 50)
     */
    test: new RegExp(`^(!?)ol-${colorsList}(?:-([0-9]+))?(?:\\/([0-9.]+))?$`),
    parse: (match) => {
      const util = match[0];
      const isImportant = match[1] === "!";
      const colorName = match[2];
      const shade = match[3];
      const opacity = match[4];

      // Convert inputs to OKLCH color string
      const colorValue = convertToOklch({
        color: colorName,
        shade,
        opacity,
      });

      return {
        isImportant,
        identifier: ".",
        rules: [
          {
            // Selector is passed raw (e.g., "b-green/50")
            // Downstream generator handles escaping the "/" and "!"
            selector: util,
            declarations: [
              { "outline-color": colorValue }
            ],
          },
        ],
      };
    },
  },
];