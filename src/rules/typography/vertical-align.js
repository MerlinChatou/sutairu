import { spacingUnitPattern } from "../utils.js";

/**
 * Utility for vertical-align.
 * Moves an inline, inline-block or table-cell element up or down relative to its line.
 * Matches: va-middle, !va-text-top, md:va-top, va-0, va-0.2em, -va-0.1em, !-va-2px
 * Refuses: va-1 (a bare number has no meaning for vertical-align), va-foo, --va-1em
 */

const verticalAlignMap = {
  'baseline': 'baseline',
  'top': 'top',
  'middle': 'middle',
  'bottom': 'bottom',
  'text-top': 'text-top',
  'text-bottom': 'text-bottom',
  'sub': 'sub',
  'super': 'super',
};

const buildRule = (util, isImportant, value) => ({
  isImportant,
  rules: [
    {
      selector: util,
      declarations: [
        {
          "vertical-align": value,
        },
      ],
    },
  ],
});

export const patterns = [
  {
    /**
     * Regex Breakdown:
     * ^(!?)       -> Group 1: Optional importance flag
     * va-         -> Prefix
     * (...)       -> Group 2: Valid vertical-align keywords from map keys
     */
    test: new RegExp(`^(!?)va-(${Object.keys(verticalAlignMap).join('|')})$`),
    parse: (match) => {
      const util = match[0]; // Full string: "!va-middle"
      const isImportant = match[1] === "!";
      const value = verticalAlignMap[match[2]];

      return buildRule(util, isImportant, value);
    },
  },
  {
    /**
     * Regex Breakdown:
     * ^(!?)       -> Group 1: Optional importance flag
     * va-0$       -> Unitless zero, the only number allowed without a unit
     */
    test: /^(!?)va-0$/,
    parse: (match) => buildRule(match[0], match[1] === "!", "0"),
  },
  {
    /**
     * Regex Breakdown:
     * ^(!?)       -> Group 1: Optional importance flag
     * (-?)        -> Group 2: Optional negative sign (written before the prefix, like -top-4)
     * va-         -> Prefix
     * (\d*\.?\d+) -> Group 3: Number (integer or decimal)
     * (unit)      -> Group 4: Required length unit from spacingUnitPattern
     */
    test: new RegExp(`^(!?)(-?)va-(\\d*\\.?\\d+)${spacingUnitPattern}$`),
    parse: (match) => {
      const util = match[0]; // Full string: "-va-0.1em"
      const isImportant = match[1] === "!";
      const sign = match[2];
      const value = `${sign}${match[3]}${match[4]}`;

      return buildRule(util, isImportant, value);
    },
  },
];
