// test/docs.test.js
//
// Checks that the documentation in docs/ only uses classes Sutairu generates.
// Classes are taken from class="…" attributes (live HTML demos and code blocks
// alike) and from inline code naming
// a single class, such as `.td-none` in a reference table. Each class is
// compiled on its own; one that gives no CSS is a typo, a renamed or removed
// utility, or a class with an unknown variant.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { compileCSS } from "../src/compiler.js";

const ROOT = process.cwd();
const DOCS_DIR = path.join(ROOT, "docs");

// Classes that give no CSS on their own because a component or a variant
// styles them through another selector (".card .header", ".group:hover …").
// The last test checks that each one is still used that way in src/.
const HOOKS = new Set([
  "header", "body", "footer", // card, modal
  "tip-body", // tooltip
  "title", "content", // toast
  "centered", "no-animation", "no-blur", // modal modifiers
  "valid", "invalid", // input, input-group
  "group", // group-hover:, group-selected:
  "selected", // selected:, group-selected:, button variants
  "not-prose", // prose opt-out
]);

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));

// Inline code naming one class: `.btn`, `.hover:bg-red`. Placeholders such as
// `.btn-{color}`, `.blur-[value]` or `.w-*` are skipped.
const inlineClass = /`\.([^`\s]+)`/g;
const isPlaceholder = (cls) => /[{}[\]*<>]/.test(cls);

/** The class="…" attributes of live demos. */
const classAttr = /\bclass="([^"]*)"/g;

/** class → ["file.md:line", …] for every class used in docs/. */
function collectDocsClasses() {
  const usage = new Map();
  const add = (cls, where) => {
    if (!usage.has(cls)) usage.set(cls, []);
    usage.get(cls).push(where);
  };
  for (const file of walk(DOCS_DIR).filter((f) => f.endsWith(".md"))) {
    const rel = path.relative(DOCS_DIR, file);
    fs.readFileSync(file, "utf8")
      .split("\n")
      .forEach((line, i) => {
        const where = `${rel}:${i + 1}`;
        for (const m of line.matchAll(classAttr)) {
          for (const cls of m[1].split(/\s+/).filter(Boolean)) add(cls, where);
        }
        for (const m of line.matchAll(inlineClass)) if (!isPlaceholder(m[1])) add(m[1], where);
      });
  }
  return usage;
}

/** Compiles without the unknown-variant warnings the walker prints. */
function quietCompile(classes) {
  const { warn, log } = console;
  console.warn = console.log = () => {};
  try {
    return compileCSS(classes);
  } finally {
    Object.assign(console, { warn, log });
  }
}

const usage = collectDocsClasses();

test("docs: every page is Markdown starting with a level-1 heading", () => {
  const files = walk(DOCS_DIR).map((f) => path.relative(DOCS_DIR, f));
  assert.ok(files.length >= 50, `only ${files.length} files in docs/`);
  assert.deepEqual(files.filter((f) => !f.endsWith(".md")), [], "docs/ holds Markdown only (the website builds every page)");
  // The website shows the first <h1> as the title of the documentation modal
  const noTitle = files.filter((f) => !fs.readFileSync(path.join(DOCS_DIR, f), "utf8").startsWith("# "));
  assert.deepEqual(noTitle, [], "these pages do not start with a '# Title' line");
});

test("docs: every class in the examples generates CSS", () => {
  assert.ok(usage.size > 500, `only ${usage.size} classes found: the scanner or docs/ changed`);
  const empty = quietCompile([]);
  const broken = [...usage.keys()]
    .filter((cls) => !HOOKS.has(cls) && quietCompile([cls]) === empty)
    .sort()
    .map((cls) => `${cls}  (${usage.get(cls).join(", ")})`);
  assert.deepEqual(broken, [], "these classes give no CSS: fix the docs, or the rule if it should exist");
});

test("docs: every hook class is still styled by a component or variant", () => {
  const sources = walk(path.join(ROOT, "src"))
    .filter((f) => /\.(js|css)$/.test(f) && !f.includes(`${path.sep}icons${path.sep}`))
    .map((f) => fs.readFileSync(f, "utf8"))
    .join("\n");
  const unused = [...HOOKS].filter((cls) => !new RegExp(`\\.${cls}(?![\\w-])`).test(sources));
  assert.deepEqual(unused, [], "these HOOKS are no longer referenced in src/: remove them from the list");
});
