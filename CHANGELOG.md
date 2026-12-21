# Changelog

Notable changes to `@merlin-chatou/sutairu`. Versions follow [Semantic Versioning](https://semver.org/).

## Unreleased

- Academics theme: softer text on danger buttons (cream in light mode, the body color in dark mode), the body color on dark buttons in dark mode, and dark text on warning buttons, whose white text had too little contrast.

## 1.5.0

- New `order-*` utility for flex and grid items: `order-<n>`, `-order-<n>`, `order-first`, `order-last`, `order-none` and the CSS-wide keywords.
- Academics theme: secondary buttons use the body text color, with the title color on hover in both color schemes. Disabled secondary buttons in dark mode keep white text so the label stays readable.

## 1.4.0

- The documentation now lives in `docs/` and ships in the npm package. It moved from sutairu-website along with its history, and `npm test` checks that every class it uses generates CSS.
- A class with an unknown variant (`hovr:bg-red`) now generates no CSS, where it used to generate the utility without the variant. The compiler warns once per unknown variant, and classes like `constructor:` or `__proto__:` no longer crash it.
