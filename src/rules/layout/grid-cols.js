import { spacingUnitPattern } from "../utils.js";

export const patterns = [
  {
    /**
     * Matches:
     *   grid-cols-3                      -> repeat(3, minmax(0, 1fr))
     *   grid-cols-none                   -> none
     *   !grid-cols-subgrid               -> subgrid
     *   grid-cols-[max-content_1fr]      -> max-content 1fr
     *   grid-cols-[200px_minmax(0,1fr)]  -> 200px minmax(0, 1fr)
     */
    test: /^(!?)grid-cols-(\d+|none|subgrid|\[.+\])$/,
    parse: (match) => {
      const [util, important, val] = match;
      const isImportant = important === "!";
      
      let gridValue;

      if (val === "none") {
        gridValue = "none";
      } else if (val === "subgrid") {
        gridValue = "subgrid";
      } else if (val.startsWith("[") && val.endsWith("]")) {
        // Strip the brackets and safely replace internal underscores with spaces
        gridValue = val.slice(1, -1).replace(/_/g, " ");
      } else {
        // Standard explicit numeric behavior
        gridValue = `repeat(${val}, minmax(0, 1fr))`;
      }

      return {
        isImportant,
        rules: [
          {
            selector: util,
            declarations: [
              { "grid-template-columns": gridValue },              
            ]
          }
        ]
      };
    }
  },
  {
    /**
     * Auto-fitting / auto-filling responsive grid.
     * As many columns of at least <size> as fit, sharing the leftover space.
     * The min(<size>, 100%) keeps a single column from overflowing a
     * container narrower than <size>.
     *
     * Matches:
     *   grid-fit-16rem   -> repeat(auto-fit, minmax(min(16rem, 100%), 1fr))
     *   !grid-fill-240   -> repeat(auto-fill, minmax(min(240px, 100%), 1fr))
     *   grid-fit-12.5ch  -> repeat(auto-fit, minmax(min(12.5ch, 100%), 1fr))
     *
     * auto-fit collapses empty tracks (items stretch to fill the row);
     * auto-fill keeps them (items keep their size, the row may end in a gap).
     *
     * Group 1: (!?)            -> Important flag
     * Group 2: (fit|fill)      -> repeat() keyword
     * Group 3: number          -> Size (unitless means px)
     * Group 4: unit (optional) -> Any spacing unit
     */
    test: new RegExp(`^(!?)grid-(fit|fill)-(\\d+(?:\\.\\d+)?)(?:${spacingUnitPattern})?$`),
    parse: (match) => {
      const [util, important, mode, num, unit] = match;
      const size = `${num}${unit || (num === "0" ? "" : "px")}`;

      return {
        isImportant: important === "!",
        rules: [
          {
            selector: util,
            declarations: [
              { "grid-template-columns": `repeat(auto-${mode}, minmax(min(${size}, 100%), 1fr))` },
            ],
          },
        ],
      };
    },
  },
];
