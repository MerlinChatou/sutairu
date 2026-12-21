/**
 * Utility for Order.
 * Sets the order of flex and grid items, without touching the HTML source order.
 */

const orderKeywords = {
  first: "-9999",
  last: "9999",
  none: "0",
};

export const patterns = [
  {
    /**
     * Matches: order-2, -order-1, !order-first, order-last, order-none, order-inherit
     * Group 1: Optional "!"
     * Group 2: "-order-<integer>" -> negative integer (no minus before keywords)
     * Group 3: "order-<integer|keyword>"
     */
    test: /^(!?)(?:-order-(\d+)|order-(\d+|first|last|none|inherit|initial|unset|revert))$/,
    parse: (match) => {
      const util = match[0];
      const isImportant = match[1] === "!";
      const value = match[2] !== undefined ? `-${match[2]}` : orderKeywords[match[3]] ?? match[3];

      return {
        isImportant,
        rules: [
          {
            selector: util,
            declarations: [
              {
                order: value,
              },
            ],
          },
        ],
      };
    },
  },
];
