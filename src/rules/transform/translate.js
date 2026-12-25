import { fractionToPercent, resolveNumericValue } from "../utils.js";

const getTransformEngine = () => ({
  "transform": `translateX(var(--su-tr-x, 0)) translateY(var(--su-tr-y, 0)) rotate(var(--su-rot, 0)) scaleX(calc(var(--su-sc-x, 1) * var(--su-sc, 1))) scaleY(calc(var(--su-sc-y, 1) * var(--su-sc, 1)))`
});

export const patterns = [
  {
    /**
     * Matches: 
     * - mv-x-10, !-mv-y-50%, mv-x-2rem
     * - mv-middle, mv-x-middle, mv-y-middle
     * - mv-20px, !-mv-5rem
     * - mv-x-1/2, -mv-1/2 (share of the element's own size)
     */
    test: /^(!?)(-?)mv(?:-(x|y))?-(?:(\d+\/\d+|\d*\.?\d+)(px|rem|%|em)?|(middle))$/,
    parse: (match) => {
      const util = match[0];
      const isImportant = match[1] === "!";
      const isNeg = match[2] === "-";
      const axis = match[3];          // 'x', 'y', or undefined (both)
      const num = match[4];           // Numeric value
      const unit = match[5];          // Unit (defaults to px, or % for a fraction)
      const isMiddle = match[6] === "middle";

      // Determine the final CSS value
      let value;
      if (isMiddle) {
        value = isNeg ? "50%" : "-50%";
      } else {
        let size = `${num}${unit || "px"}`;
        if (num.includes("/")) size = unit ? `${resolveNumericValue(num)}${unit}` : fractionToPercent(num);
        value = `${isNeg ? "-" : ""}${size}`;
      }

      // Determine which variables to update
      const declarations = {};
      if (!axis || axis === "x") declarations["--su-tr-x"] = value;
      if (!axis || axis === "y") declarations["--su-tr-y"] = value;

      return {
        isImportant,
        rules: [{
          selector: util,
          declarations: [declarations, getTransformEngine()]
        }]
      };
    }
  }
];