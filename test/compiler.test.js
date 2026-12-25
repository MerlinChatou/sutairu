// test/compiler.test.js

import { test } from "node:test";
import { compileCSS } from "../src/compiler.js";
import { sampleClasses } from "./fixtures.js";



// Loop through your sample classes to create individual test cases
sampleClasses.forEach((className) => {
  test(`compiler: ${className}`, async (t) => {
    // Compile just this one class
    const css = await compileCSS([className]);

    // Clean up the output (remove extra newlines/whitespace)
    const sanitizedCss = css.trim();

    // The snapshot will now be specific to this one class
    t.assert.snapshot(sanitizedCss);
  });
});

// An important class must keep its "!" in the selector: without it, `!w-4`
// matches nothing and makes every plain `w-4` important instead.
sampleClasses
  .filter((className) => className.slice(className.lastIndexOf(":") + 1).startsWith("!"))
  .forEach((className) => {
    test(`compiler keeps the "!" of: ${className}`, async (t) => {
      const css = await compileCSS([className]);
      t.assert.ok(css.includes("\\!"), css);
      t.assert.match(css, /!important/);
    });
  });

// Classes that must give no CSS: a bare number for vertical-align, an unknown
// keyword, and a doubled negative sign; for hyphens, a missing or unknown
// keyword and a trailing suffix; ordinary words found in scanned files that
// look like a coordinate or a z-index; a style that borders do not have.
const refusedClasses = [
  ["va-1", /vertical-align/],
  ["va-foo", /vertical-align/],
  ["--va-1em", /vertical-align/],
  ["hy-", /hyphens/],
  ["hy-foo", /hyphens/],
  ["hy-auto-1", /hyphens/],
  ["top-level", /top:/],
  ["left-side", /left:/],
  ["inset-inline", /inset/],
  ["inset-x-foo", /inset/],
  ["z-index", /z-index/],
  ["z-foo", /z-index/],
  ["b-auto", /border-style/],
];

refusedClasses.forEach(([className, property]) => {
  test(`compiler refuses: ${className}`, async (t) => {
    const css = await compileCSS([className]);
    t.assert.doesNotMatch(css, property);
    t.assert.equal(css, await compileCSS([]));
  });
});
