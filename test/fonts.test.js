// test/fonts.test.js
//
// The fonts option: with `fonts: false` / `--no-fonts`, the generated CSS must
// load nothing from another server, whatever the theme. Run through the CLI, so
// the flag, the config file and both output files are covered.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { sampleClasses } from "./fixtures.js";

const ROOT = path.resolve(import.meta.dirname, "..");
const THEMES = fs.readdirSync(path.join(ROOT, "src/themes"));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sutairu-fonts-"));
after(() => fs.rmSync(tmp, { recursive: true, force: true }));

let run = 0;
function build({ args = [], userConfig = {} } = {}) {
  const cwd = path.join(tmp, String(run++));
  fs.mkdirSync(path.join(cwd, "src"), { recursive: true });
  fs.writeFileSync(path.join(cwd, "package.json"), `{"type":"module"}`);
  fs.writeFileSync(path.join(cwd, "src/index.html"), `<div class="${sampleClasses.join(" ")}"></div>`);
  fs.writeFileSync(
    path.join(cwd, "sutairu.config.js"),
    `export default ${JSON.stringify({ themes: THEMES.join(","), output: "./out.css", ...userConfig })};`,
  );
  execFileSync(process.execPath, [path.join(ROOT, "bin/cli.js"), "--once", ...args], { cwd, stdio: "pipe" });
  return ["out.css", "out.min.css"].map((file) => [file, fs.readFileSync(path.join(cwd, file), "utf-8")]);
}

function assertNothingRemote(outputs) {
  for (const [file, css] of outputs) {
    assert.doesNotMatch(css, /@import/, `${file} has an @import`);
    assert.doesNotMatch(css, /fonts\.(googleapis|gstatic)\.com/, `${file} mentions Google Fonts`);
    assert.doesNotMatch(css, /url\(\s*["']?(https?:)?\/\//i, `${file} loads a remote file`);
    for (const theme of THEMES) {
      assert.match(css, new RegExp(`\\[data-theme=["']?${theme}["']?\\]`), `${file} lost the ${theme} theme`);
    }
    assert.match(css, /--su-ff-base:\s*"?Inter/, `${file} lost the font names`);
  }
}

test("fonts: Google Fonts is loaded by default", () => {
  for (const [file, css] of build()) {
    assert.match(css, /^@import [^\n]*fonts\.googleapis\.com/, file);
  }
});

test("fonts: false in the config file loads nothing from another server", () => {
  assertNothingRemote(build({ userConfig: { fonts: false } }));
});

test("fonts: --no-fonts loads nothing from another server, even with fonts: true in the config file", () => {
  assertNothingRemote(build({ args: ["--no-fonts"], userConfig: { fonts: true } }));
});

test("fonts: the option changes nothing but the imports", () => {
  const withFonts = build()[1][1];
  const without = build({ args: ["--no-fonts"] })[1][1];
  assert.equal(withFonts.replace(/^(@import "[^"]*";)+/, ""), without);
});
