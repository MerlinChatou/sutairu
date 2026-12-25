// ./src/processor.js
import { logger } from "./utils/logger.js";
import { readStatic } from "./utils/css-loader.js";
import { shakeVariables, collectVarTokens } from "./utils/tree-shake.js";
import { hoistImports, removeImports } from "./utils/css-hoist.js";
import { extractClasses } from "./patterns.js";
import fs from "fs-extra";
import { transform } from "lightningcss";
import { compileCSS } from "./compiler.js";

export const fileClassMap = new Map();
// file -> Set of --tokens it mentions (keeps the theme variables the user reads)
export const fileVarMap = new Map();

export function resetFileClassMap() {
  fileClassMap.clear();
  fileVarMap.clear();
}

/** Forgets a file that was deleted or is no longer watched. */
export function forgetFile(filePath) {
  fileClassMap.delete(filePath);
  fileVarMap.delete(filePath);
}


/**
 * Scans a file for CSS classes and updates the fileClassMap.
 * @param {string} filePath - The path to the file to scan.
 */
export function scanFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, "utf-8");
    const classes = extractClasses(content);
    logger.verbose(`${classes.size} candidate classes in ${filePath}`);
    fileClassMap.set(filePath, classes);
    fileVarMap.set(filePath, collectVarTokens(content));
  } catch (err) {
    console.error(`Error: ${filePath}`, err.message);
  }
}


/**
 * Generates, compiles, and minifies the final CSS output based on scanned classes, 
 * conditional component/loader dependencies, and configuration.
 * 
 * @param {Object} config - The configuration object (includes themes and output paths).
 * @param {string[]} safeList - An array of classes to force-include.
 * @returns {Promise<Object>} Statistics object containing bundle metrics (classes count, file count, and sizes).
 */
export async function generateCSS(config, safeList) {
  logger.verbose("Start generating CSS");

  // 1. Get all unique classes
  const allUniqueClasses = new Set();
  for (const classes of fileClassMap.values()) {
    classes.forEach((cls) => allUniqueClasses.add(cls));
  }
  // Add safelist
  safeList.forEach((cls) => allUniqueClasses.add(cls));
  logger.verbose(`${allUniqueClasses.size} classes found`);

  // 2. Build css from class list
  const onDemandCSS = compileCSS(Array.from(allUniqueClasses));


  // 3. Load static CSS (reset.css, themes, etc.)
  const staticFiles = [
    "base/reset.css",
    "base/base.css",
    "base/theme-defaults.css",
    ...config.themes.map((t) => `themes/${t}/core.css`),
    ...config.themes.map((t) => `themes/${t}/button.css`),
    ...config.themes.map((t) => `themes/${t}/input.css`),
    ...config.themes.map((t) => `themes/${t}/modal.css`),
    ...config.themes.map((t) => `themes/${t}/card.css`),
    ...config.themes.map((t) => `themes/${t}/code.css`),
    ...config.themes.map((t) => `themes/${t}/tooltip.css`),
    ...config.themes.map((t) => `themes/${t}/toast.css`),
    ...config.themes.map((t) => `themes/${t}/typography.css`),
  ];
  
  
  //  Loader Animation Dependencies:
  //  • .loader            → su-loader-rotation
  //  • .loader-clip       → su-loader-rotation, su-loader-clip
  //  • .loader-skeleton   → su-loader-skeleton
  //  • .loader-grow       → su-loader-grow
  //  • .loader-dots-fade  → su-loader-dots-fade
  //  • .loader-dots-spin  → su-loader-dots-spin
  //  • .loader-comet      → su-loader-comet, su-loader-rotation

  const loaderFilesToLoad = new Set();

  // 4. Check for loader classes and add required loader files
  // Match on the utility itself (after variants and "!"), never on a substring:
  // token-based scanning sees words like "multiple" or "tooltip" in prose and code.
  const loaderFiles = {
    "loader": ["rotation"],
    "loader-clip": ["rotation", "clip"],
    "loader-skeleton": ["skeleton"],
    "loader-grow": ["grow"],
    "loader-dots-fade": ["dots-fade"],
    "loader-dots-spin": ["dots-spin"],
    "loader-comet": ["comet", "rotation"],
  };
  const tooltipClasses = new Set(["tip", "tip-top", "tip-bottom", "tip-left", "tip-right", "tip-start", "tip-end"]);

  for (const cls of allUniqueClasses) {
    const utility = cls.slice(cls.lastIndexOf(":") + 1).replace(/^!/, "");
    for (const name of Object.hasOwn(loaderFiles, utility) ? loaderFiles[utility] : []) {
      loaderFilesToLoad.add(`base/loaders/${name}.css`);
    }
    if (tooltipClasses.has(utility)) {
      loaderFilesToLoad.add("base/tooltip.css");
    }
  }

  // 5. Append only the required loader files
  if (loaderFilesToLoad.size > 0) {
    logger.verbose(`Including ${loaderFilesToLoad.size} loader animation file(s).`);
    staticFiles.push(...Array.from(loaderFilesToLoad));
  }

  // 6. Load static CSS. With treeShake (the default), the theme variables that
  // nothing reads are removed from the component-level theme files and from
  // theme-defaults.css. core.css (palette, semantic colours, typography) is
  // always shipped whole: it is the public API users read from their own CSS.
  const contents = await Promise.all(staticFiles.map(readStatic));

  // The only @import rules in the static files are the themes' web fonts. With
  // fonts: false they are left out, so the page sends no request to Google Fonts.
  if (config.fonts === false) {
    contents.forEach((css, i) => (contents[i] = removeImports(css)));
  }

  if (config.treeShake !== false) {
    const isPrunable = (file) =>
      file === "base/theme-defaults.css" || (file.startsWith("themes/") && !file.endsWith("/core.css"));
    const roots = new Set(safeList.filter((item) => item.startsWith("--")));
    for (const tokens of fileVarMap.values()) tokens.forEach((t) => roots.add(t));

    const prunable = staticFiles.map((file, i) => isPrunable(file) && i).filter((i) => i !== false);
    const { css, removed } = shakeVariables({
      keep: [onDemandCSS, ...contents.filter((_, i) => !prunable.includes(i))],
      prune: prunable.map((i) => ({ file: staticFiles[i], css: contents[i] })),
      roots,
    });
    prunable.forEach((fileIndex, k) => (contents[fileIndex] = css[k]));
    logger.verbose(`Tree-shaking removed ${removed} unused theme variable definition(s).`);
  }
  const staticCss = contents.join("\n");
  let finalCSS = `${staticCss}\n\n${onDemandCSS}`;

  // 7. Move all @import at the very top of the CSS
  finalCSS = hoistImports(finalCSS);

  // 8. Minify
  const { code } = transform({
    code: Buffer.from(finalCSS),
    minify: true,
  });

  const minified = code.toString();

  // Save to files .css and .min.css
  const outputPath = config.output;
  const minOutputPath = outputPath.replace(/\.css$/, ".min.css");
  await fs.outputFileSync(outputPath, `${finalCSS}`);
  await fs.writeFileSync(minOutputPath, minified);

  // Log results and stats
  logger.info(`Minified CSS generated at ${minOutputPath}`);
  const stats = {
    classes: allUniqueClasses.size,
    files: fileClassMap.size,
    cssSize: fs.statSync(outputPath).size,
    minCssSize: fs.statSync(minOutputPath).size,
  };
  return stats;
}

export const getFileCount = () => fileClassMap.size;
