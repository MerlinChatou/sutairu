// test/themes.test.js
//
// Checks that every theme in src/themes is complete and self-contained:
// - it has all the CSS files the processor loads,
// - its selectors only target its own [data-theme="<name>"],
// - every --su-* variable the framework reads without a fallback is defined,
//   either by the theme itself or by the shared base CSS (theme-defaults.css),
// - every variable it sets in a dark-scheme block also has a light value.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const THEMES_DIR = path.join(ROOT, "src/themes");
const BASE_DIR = path.join(ROOT, "src/base");
const RULES_DIR = path.join(ROOT, "src/rules");

// Must match the list in src/processor.js#generateCSS
const THEME_FILES = ["core.css", "button.css", "input.css", "modal.css", "card.css", "code.css", "tooltip.css", "toast.css", "typography.css"];

// The default theme also applies to a page with no data-theme at all
const DEFAULT_THEME = "sutairu";

// Variables read by the framework that no theme defines yet (known gaps).
// Remove an entry once it is defined; do not add new ones to silence the test.
const KNOWN_UNDEFINED = new Set([
  "--su-btn-link-outline-focus-visible", // src/rules/components/btn-link.js
  "--su-btn-shadow", // src/rules/components/button-base.js
]);

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));

// Remove comments and @import statements (so the first selector of a file is checked)
// (a font URL can contain ";", so match up to the closing parenthesis)
const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@import\s+url\([^)]*\)[^;]*;/g, "");

// Steps inside @keyframes are not element selectors
const isKeyframeStep = (selector) => /^(from|to|\d+(\.\d+)?%)$/.test(selector);

const VAR_NAME = "--su-[a-zA-Z0-9_-]*[a-zA-Z0-9_]";

// Variables read with var(--su-x) and no fallback, and variables declared, in base CSS and rule modules
const frameworkFiles = [
  ...walk(BASE_DIR).filter((f) => f.endsWith(".css")),
  ...walk(RULES_DIR).filter((f) => f.endsWith(".js") && !f.includes(`${path.sep}icons${path.sep}data${path.sep}`)),
];

const required = new Map(); // variable -> files reading it
const declaredByFramework = new Set();
for (const file of frameworkFiles) {
  const text = stripComments(fs.readFileSync(file, "utf8"));
  for (const m of text.matchAll(new RegExp(`var\\(\\s*(${VAR_NAME})\\s*\\)`, "g"))) {
    if (!required.has(m[1])) required.set(m[1], new Set());
    required.get(m[1]).add(path.relative(ROOT, file));
  }
  for (const m of text.matchAll(new RegExp(`["']?(${VAR_NAME})["']?\\s*:`, "g"))) declaredByFramework.add(m[1]);
}

const themes = fs.readdirSync(THEMES_DIR, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);

test("theme list is not empty", () => {
  assert.ok(themes.includes(DEFAULT_THEME), `default theme "${DEFAULT_THEME}" is missing`);
});

for (const theme of themes) {
  const dir = path.join(THEMES_DIR, theme);

  test(`theme ${theme}: has every file the processor loads`, () => {
    const missing = THEME_FILES.filter((f) => !fs.existsSync(path.join(dir, f)));
    assert.deepEqual(missing, [], `missing files in src/themes/${theme}`);
  });

  const sources = THEME_FILES.filter((f) => fs.existsSync(path.join(dir, f))).map((f) => ({
    file: f,
    css: stripComments(fs.readFileSync(path.join(dir, f), "utf8")),
  }));

  test(`theme ${theme}: selectors only target [data-theme="${theme}"]`, () => {
    const problems = [];
    for (const { file, css } of sources) {
      for (const m of css.matchAll(/\[data-theme="([^"]+)"\]/g)) {
        if (m[1] !== theme) problems.push(`${file}: targets [data-theme="${m[1]}"]`);
      }
      // Selector lists of each rule (text before "{", ignoring at-rules)
      for (const m of css.matchAll(/(^|})\s*([^{}@]+)\{/g)) {
        for (const selector of m[2].split(",").map((s) => s.trim()).filter(Boolean)) {
          const ownTheme = selector.startsWith(`[data-theme="${theme}"]`);
          const defaultRoot = theme === DEFAULT_THEME && selector.startsWith(":root:not([data-theme])");
          if (!ownTheme && !defaultRoot && !isKeyframeStep(selector)) problems.push(`${file}: selector "${selector}" is not scoped to the theme`);
        }
      }
    }
    assert.deepEqual(problems, []);
  });

  test(`theme ${theme}: defines every variable the framework needs`, () => {
    const defined = new Set(sources.flatMap(({ css }) => [...css.matchAll(new RegExp(`(${VAR_NAME})\\s*:`, "g"))].map((m) => m[1])));
    const missing = [...required.keys()]
      .filter((v) => !defined.has(v) && !declaredByFramework.has(v) && !KNOWN_UNDEFINED.has(v))
      .sort()
      .map((v) => `${v} (used in ${[...required.get(v)].join(", ")})`);
    assert.deepEqual(missing, [], "define these in the theme or in src/base/theme-defaults.css");
  });

  test(`theme ${theme}: every dark-scheme variable also has a light value`, () => {
    // A variable set only in a [data-color-scheme="dark"] block is undefined in light mode
    const dark = new Map(); // variable -> file
    const light = new Set();
    for (const { file, css } of sources) {
      for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        const isDark = m[1].includes('[data-color-scheme="dark"]');
        for (const d of m[2].matchAll(new RegExp(`(${VAR_NAME})\\s*:`, "g"))) {
          if (isDark) dark.set(d[1], file);
          else light.add(d[1]);
        }
      }
    }
    const darkOnly = [...dark.keys()]
      .filter((v) => !light.has(v) && !declaredByFramework.has(v))
      .sort()
      .map((v) => `${v} (in ${dark.get(v)})`);
    assert.deepEqual(darkOnly, [], "define these in the theme's light/base block too, or in src/base/theme-defaults.css");
  });
}

test("known undefined variables are still undefined", () => {
  // Fails once a known gap gets defined, so the entry can be removed from KNOWN_UNDEFINED
  const definedSomewhere = [...KNOWN_UNDEFINED].filter(
    (v) =>
      declaredByFramework.has(v) ||
      themes.some((t) =>
        THEME_FILES.some((f) => {
          const p = path.join(THEMES_DIR, t, f);
          return fs.existsSync(p) && new RegExp(`${v}\\s*:`).test(stripComments(fs.readFileSync(p, "utf8")));
        }),
      ),
  );
  assert.deepEqual(definedSomewhere, []);
});
