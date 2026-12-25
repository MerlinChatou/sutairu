// Class names are lowercase even where the CSS value is not: the scanner drops
// every token with an uppercase letter.
const pointerEventsMap = {
  'auto': 'auto',
  'none': 'none',
  'all': 'all',
  'visible-painted': 'visiblePainted',
  'visible-fill': 'visibleFill',
  'visible-stroke': 'visibleStroke',
  'visible': 'visible',
  'painted': 'painted',
  'fill': 'fill',
  'stroke': 'stroke',
};

export const patterns = [
  {
    /**
     * Matches: pe-none, !pe-auto, pe-visible-fill
     * Using 'pe-' shorthand for Pointer Events
     */
    test: new RegExp(`^(!?)pe-(${Object.keys(pointerEventsMap).join('|')})$`),
    parse: (match) => {
      const [util, important, key] = match;

      return {
        isImportant: important === "!",
        rules: [
          {
            selector: util,
            declarations: [
              { "pointer-events": pointerEventsMap[key] }
            ]
          }
        ]
      };
    }
  }
];