import { test, mock } from "node:test";
import assert from "node:assert/strict";
import { compileCSS } from "../src/compiler.js";
import { logger } from "../src/utils/logger.js";

/** Run fn and return every console.warn call's arguments. */
function captureWarnings(fn) {
  const warn = mock.method(console, "warn", () => {});
  try {
    fn();
    return warn.mock.calls.map((call) => call.arguments);
  } finally {
    warn.mock.restore();
  }
}

const unknownHovr = 'Unknown variant "hovr" detected in class chain "hovr". Classes using this variant are skipped.';

// Must run first: node --test gives each file its own process, so the logger is not initialized yet.
test("logger: unknown variant warning before init() has no prefix and is printed once", () => {
  const warnings = captureWarnings(() => compileCSS(["hovr:mb-4"]));
  assert.deepEqual(warnings, [[`\x1b[33m[WARN] ${unknownHovr}\x1b[0m`]]);
});

test("logger: each unknown variant is reported once per compile", () => {
  const warnings = captureWarnings(() => compileCSS(["hovr:mb-4", "hovr:p-2", "hovr:hover:m-1", "foo:bg-red-500"]));
  assert.deepEqual(warnings, [
    [`\x1b[33m[WARN] ${unknownHovr}\x1b[0m`],
    ['\x1b[33m[WARN] Unknown variant "foo" detected in class chain "foo". Classes using this variant are skipped.\x1b[0m'],
  ]);
});

test("logger: warning uses the label set by init()", () => {
  logger.init(false, "SUTAIRU");
  try {
    const warnings = captureWarnings(() => compileCSS(["hovr:mb-4"]));
    assert.deepEqual(warnings, [[`\x1b[33m[SUTAIRU] [WARN] ${unknownHovr}\x1b[0m`]]);
  } finally {
    logger.init(false, "");
  }
});

test("logger: log() is an alias of info()", () => {
  const log = mock.method(console, "log", () => {});
  try {
    logger.log("hello");
    assert.deepEqual(log.mock.calls.map((call) => call.arguments), [["hello"]]);
  } finally {
    log.mock.restore();
  }
});

// --- Unknown variants produce no CSS ----------------------------------------

/** Compile with warnings silenced and return the CSS. */
const compileQuietly = (classes) => {
  let css;
  captureWarnings(() => (css = compileCSS(classes)));
  return css;
};

test("walker: a class with an unknown variant produces no CSS", () => {
  const css = compileQuietly(["hovr:mb-4", "hovr:hover:p-2", "dark:hovr:m-1", "foo:bg-red-500"]);
  assert.equal(css, compileCSS([]));
});

test("walker: known classes next to an unknown variant are still generated", () => {
  const css = compileQuietly(["mb-4", "hovr:mb-4", "hover:p-2"]);
  assert.match(css, /\.mb-4 \{/);
  assert.match(css, /\.hover\\:p-2:hover/);
  assert.doesNotMatch(css, /hovr/);
});

test("walker: Object prototype names are not variants", () => {
  const warnings = captureWarnings(() =>
    assert.equal(compileCSS(["constructor:mb-4", "__proto__:p-2", "tostring:m-1"]), compileCSS([])),
  );
  assert.equal(warnings.length, 3);
});
