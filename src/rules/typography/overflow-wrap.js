/**
 * Utility for overflow-wrap.
 * Lets long unbreakable strings (file names, URLs, hashes) wrap instead of
 * overflowing their container.
 *
 * - ow-break    -> break-word: wraps only when the word would overflow; the
 *                  word still counts at full width for min-content sizing.
 * - ow-anywhere -> anywhere: same wrapping, but soft wrap opportunities are
 *                  counted for min-content, so a flex/grid item can shrink
 *                  below its longest word.
 *
 * Not to be confused with wb-* (word-break), a different property.
 */

const wrapMap = {
  normal: "normal",
  break: "break-word",
  anywhere: "anywhere",
};

export const patterns = [
  {
    /**
     * Matches:
     * - ow-normal, ow-break, !ow-anywhere, md:ow-anywhere
     *
     * Group 1: (!?)                      -> Important flag
     * Prefix:  ow-                       -> Utility prefix
     * Group 2: (normal|break|anywhere)   -> overflow-wrap keys
     */
    test: new RegExp(`^(!?)ow-(${Object.keys(wrapMap).join("|")})$`),
    parse: (match) => {
      const [util, important, key] = match;

      return {
        isImportant: important === "!",
        rules: [
          {
            selector: util,
            declarations: [{ "overflow-wrap": wrapMap[key] }],
          },
        ],
      };
    },
  },
];
