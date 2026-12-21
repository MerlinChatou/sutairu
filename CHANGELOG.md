# Changelog

Notable changes to `@merlin-chatou/sutairu`. Versions follow [Semantic Versioning](https://semver.org/).

## 1.4.0

- The documentation now lives in `docs/` and ships in the npm package. It moved from sutairu-website along with its history, and `npm test` checks that every class it uses generates CSS.
- A class with an unknown variant (`hovr:bg-red`) now generates no CSS, where it used to generate the utility without the variant. The compiler warns once per unknown variant, and classes like `constructor:` or `__proto__:` no longer crash it.
