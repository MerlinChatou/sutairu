// Builds the CSS of the playground page (style.css and style.min.css).
// Run from this folder:  cd playground && node ../bin/cli.js
// Paths are relative to the folder the command is run from.

export default {
  watch: "./",              // scan only the playground folder
  once: true,               // build once and exit, no watch
  ext: "html",              // only index.html (skips highlight/*.js and the generated CSS)
  themes: "sutairu",
  output: "./style.css",    // also writes ./style.min.css
};
