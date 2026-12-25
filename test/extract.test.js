import { test } from "node:test";
import assert from "node:assert/strict";
import { extractClasses } from "../src/patterns.js";
import { compileCSS } from "../src/compiler.js";
import { sampleClasses } from "./fixtures.js";

/** Assert that every expected class is extracted from the source. */
function assertExtracts(source, expected) {
  const found = extractClasses(source);
  for (const cls of expected) {
    assert.ok(found.has(cls), `expected "${cls}" in ${JSON.stringify([...found])}`);
  }
  return found;
}

/** Assert that every expected class produces a CSS rule once extracted and compiled. */
function assertCompiles(source, expected) {
  const css = compileCSS([...assertExtracts(source, expected)]);
  for (const cls of expected) {
    const escaped = cls.replace(/[!:./%()[\],#]/g, (c) => `\\${c}`).replace(/^-/, "\\-");
    assert.ok(css.includes(`.${escaped}`), `expected a rule for "${cls}"`);
  }
}

// A class the scanner drops can only be used through the safelist.
test("extract: every fixture class is detected", () => {
  assertExtracts(`<div class="${sampleClasses.join(" ")}"></div>`, sampleClasses);
});

// --- Markup forms ----------------------------------------------------------

test("extract: class and className attributes", () => {
  assertCompiles(`<div class="d-flex p-2"><span className='mt-0'></span></div>`, ["d-flex", "p-2", "mt-0"]);
});

test("extract: class={'…'} single literal", () => {
  assertCompiles("<div class={'d-block'} className={`p-4`}></div>", ["d-block", "p-4"]);
});

test("extract: Svelte 5 class list", () => {
  assertCompiles(`<div class={['flex-x p-2 border', dragging && 'b-accent bg-accent/8']}></div>`, [
    "flex-x",
    "p-2",
    "border",
    "b-accent",
    "bg-accent/8",
  ]);
});

test("extract: Svelte 5 class object", () => {
  assertCompiles(`<div class={{ 'b-accent': dragging, 'fw-bold': active }}></div>`, ["b-accent", "fw-bold"]);
});

test("extract: ternary", () => {
  assertCompiles(`<div class={open ? 'd-block' : 'd-none'}></div>`, ["d-block", "d-none"]);
});

test("extract: clsx() helper", () => {
  assertCompiles(`<button class={clsx('btn', primary && 'btn-primary')}></button>`, ["btn", "btn-primary"]);
});

test("extract: Svelte class: directives, including / . and variants", () => {
  assertCompiles(`<div class:active-x={a} class:bg-accent/8={b} class:lh-1.6={c} class:md:p-2={d}></div>`, [
    "bg-accent/8",
    "lh-1.6",
    "md:p-2",
  ]);
});

test("extract: React className ternary", () => {
  assertCompiles(`<div className={cond ? 'd-flex' : 'bg-red-500'} />`, ["d-flex", "bg-red-500"]);
});

test("extract: Vue :class object", () => {
  assertCompiles(`<div :class="{ 'fw-bold': isActive, 'd-none': hidden }"></div>`, ["fw-bold", "d-none"]);
});

// --- Strings outside markup ------------------------------------------------

test("extract: class strings in a .ts object", () => {
  assertCompiles(`const DEFAULT_CLASSES = { p: 'mt-0 mb-4', img: 'h-auto' };`, ["mt-0", "mb-4", "h-auto"]);
});

test("extract: template literal without interpolation", () => {
  assertCompiles("const c = `d-grid gap-2`;", ["d-grid", "gap-2"]);
});

test("extract: interpolated class names are not guessed (use the safelist)", () => {
  const found = extractClasses("const c = `bg-${color}-500`;");
  assert.ok(![...found].some((cls) => cls.startsWith("bg-")), [...found].join(" "));
});

// --- Token grammar ---------------------------------------------------------

test("extract: variants", () => {
  assertCompiles(`<p class="md:p-2 dark:bg-red-500 hover:fw-bold first:mt-0 dark:md:hover:m-2.5em"></p>`, [
    "md:p-2",
    "dark:bg-red-500",
    "hover:fw-bold",
    "first:mt-0",
    "dark:md:hover:m-2.5em",
  ]);
});

test("extract: important, negative, decimals, percentages and slashes", () => {
  assertCompiles(`<p class="!b-1.5rem r-0.375rem lh-1.6 top-100% bg-accent/8 -mv-x-10% !opacity-1/2"></p>`, [
    "!b-1.5rem",
    "r-0.375rem",
    "lh-1.6",
    "top-100%",
    "bg-accent/8",
    "-mv-x-10%",
    "!opacity-1/2",
  ]);
});

test("extract: parentheses, commas and brackets inside a class", () => {
  assertCompiles(`<p class="tr-shadow-step(1,end) grid-cols-[200px_minmax(0,1fr)]"></p>`, [
    "tr-shadow-step(1,end)",
    "grid-cols-[200px_minmax(0,1fr)]",
  ]);
});

test("extract: punctuation around a token is stripped", () => {
  assertExtracts(`document.querySelector('.d-flex'); list = [p-2, m-4]; ("fw-bold").`, ["d-flex", "p-2", "m-4", "fw-bold"]);
});

test("extract: unknown variants, URLs and module specifiers are dropped", () => {
  const found = extractClasses(`drak:bg-red-500 https://sutairu.dev/docs import fs from "node:fs"; title: x`);
  for (const cls of found) assert.ok(!cls.includes(":"), `unexpected "${cls}"`);
});

test("extract: identifiers with uppercase and single characters are dropped", () => {
  const found = extractClasses(`const isActive = DEFAULT_CLASSES.p; let a = b;`);
  assert.deepEqual([...found].sort(), ["const", "let"]);
});

// --- Prose -----------------------------------------------------------------

test("extract: prose produces only harmless rules", () => {
  const prose =
    "Note: the modal opens when you click the button, then a small tip appears at the top-right of the card. " +
    "It is hidden on mobile, so display a static list instead (see https://sutairu.dev/docs or node:fs). " +
    "Is it relative to the container? Yes, mostly!";
  const css = compileCSS([...extractClasses(prose)]);
  const generated = new Set([...css.matchAll(/^\s*\.([^\s{,>:.[]+)/gm)].map((m) => m[1]));
  const harmless = new Set(["modal", "tip", "card", "top-right", "hidden", "relative", "static", "container", "block", "flex"]);
  for (const cls of generated) assert.ok(harmless.has(cls), `unexpected rule ".${cls}" from prose`);
});

// --- Resolver safety -------------------------------------------------------

test("compiler: Object prototype names are not rules", () => {
  assert.doesNotThrow(() => compileCSS(["constructor", "tostring", "hasownproperty", "__proto__"]));
  assert.doesNotMatch(compileCSS(["constructor"]), /\.constructor/);
});

// --- Children variant ------------------------------------------------------

test("extract: * children variant", () => {
  const found = assertExtracts(`<ul class="*:mb-4 md:*:p-2 *:hover:fw-bold *:!mb-0"></ul>`, [
    "*:mb-4",
    "md:*:p-2",
    "*:hover:fw-bold",
    "*:!mb-0",
  ]);
  const css = compileCSS([...found]);
  assert.match(css, /:where\(\.\\\*\\:mb-4\) > \* \{/);
  assert.match(css, /:where\(\.md\\:\\\*\\:p-2\) > \* \{/);
});

test("extract: any other * still separates tokens", () => {
  const found = extractClasses(`**mb-4** count*2 a**b /* flex */ **:p-2 *:drak:p-2 *`);
  for (const cls of found) assert.ok(!cls.includes("*"), `unexpected "${cls}"`);
  for (const cls of ["mb-4", "count", "flex", "p-2"]) assert.ok(found.has(cls), `expected "${cls}"`);
});
