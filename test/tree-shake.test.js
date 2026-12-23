// test/tree-shake.test.js
//
// Theme variable tree-shaking (src/utils/tree-shake.js, wired in processor.js#generateCSS):
// - unit: definitions are kept only when reachable from a root,
// - integration: a shaken bundle never reads a variable the full bundle defines
//   but the shaken one dropped, for every theme and every fixture class.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { shakeVariables, collectVarTokens } from "../src/utils/tree-shake.js";
import { generateCSS, scanFile, resetFileClassMap } from "../src/processor.js";
import { logger } from "../src/utils/logger.js";
import { sampleClasses } from "./fixtures.js";

logger.init(false, "TEST");

const THEMES = fs.readdirSync(path.join(process.cwd(), "src/themes"));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sutairu-shake-"));

const defined = (css) => new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
const read = (css) => new Set([...css.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]));

let run = 0;
async function build({ source = "", themes = ["sutairu"], safelist = [], treeShake = true }) {
  const dir = path.join(tmp, String(run++));
  fs.mkdirSync(dir);
  const file = path.join(dir, "index.html");
  fs.writeFileSync(file, source);
  resetFileClassMap();
  scanFile(file);
  const output = path.join(dir, "out.css");
  await generateCSS({ themes, output, treeShake }, safelist);
  return fs.readFileSync(output.replace(/\.css$/, ".min.css"), "utf-8");
}

test("tree-shake: keeps reachable definitions, drops the rest", () => {
  const { css, removed } = shakeVariables({
    keep: [".a{color:var(--used)}"],
    prune: [{ file: "t.css", css: ":root{--used:var(--dep);--dep:var(--deeper);--deeper:red;--unused:blue;--orphan:var(--used)}" }],
    roots: ["--from-user"],
  });
  assert.match(css[0], /--used:/);
  assert.match(css[0], /--dep:/);
  assert.match(css[0], /--deeper:/);
  assert.doesNotMatch(css[0], /--unused|--orphan/);
  assert.equal(removed, 2);
});

test("tree-shake: ordinary declarations in a prunable file are roots, empty blocks disappear", () => {
  const { css } = shakeVariables({
    keep: [],
    prune: [{ file: "t.css", css: ":root{--anim:fade}.m{animation:var(--anim)}[data-theme=x]{--gone:1}" }],
  });
  assert.match(css[0], /--anim:/);
  assert.doesNotMatch(css[0], /--gone|data-theme/);
});

test("tree-shake: user files contribute --tokens", () => {
  const tokens = collectVarTokens(`<div style="--su-accent: red"></div><script>el.style.getPropertyValue('--su-btn-primary-bg')</script>`);
  assert.ok(tokens.has("--su-accent"));
  assert.ok(tokens.has("--su-btn-primary-bg"));
});

test("tree-shake: only the variables of the classes in use are shipped", async () => {
  const css = await build({ source: `<button class="btn-primary">Go</button>` });
  assert.match(css, /--su-btn-primary-bg:/);
  assert.doesNotMatch(css, /--su-btn-danger-bg:/);
  assert.doesNotMatch(css, /--hljs-/);
  assert.match(css, /--su-blue:/, "core.css is always shipped whole");
});

test("tree-shake: variables named in user files or the safelist are kept", async () => {
  const css = await build({
    source: `<style>.mine { color: var(--su-btn-danger-bg) }</style>`,
    safelist: ["--su-kbd-bg"],
  });
  assert.match(css, /--su-btn-danger-bg:/);
  assert.match(css, /--su-kbd-bg:/);
});

test("tree-shake: treeShake false ships every variable", async () => {
  const css = await build({ treeShake: false });
  assert.match(css, /--su-btn-danger-bg:/);
  assert.match(css, /--hljs-/);
});

for (const theme of THEMES) {
  test(`tree-shake: ${theme} keeps every variable its fixture classes read`, async () => {
    const source = `<div class="${sampleClasses.join(" ")}"></div>`;
    const full = await build({ source, themes: [theme], treeShake: false });
    const shaken = await build({ source, themes: [theme] });
    const fullDefs = defined(full);
    const shakenDefs = defined(shaken);
    const lost = [...read(shaken)].filter((v) => fullDefs.has(v) && !shakenDefs.has(v));
    assert.deepEqual(lost, []);
    assert.ok(shaken.length <= full.length);
  });
}
