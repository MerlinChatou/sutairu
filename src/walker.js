import { variantHandlers } from "./variants/index.js";
import { resolveCoreUtilitiesStyle, resolveCoreComponentsStyle } from "./resolver.js";
import { generateCSS } from "./cssGenerator.js";
import { logger } from "./utils/logger.js";

/**
 * Walk through the tree and generate the CSS.
 * 
 * @param {Object} tree - The tree to process.
 * @param {Object} [options={}] - Configuration options.
 * @param {boolean} [options.isComponents=false] - Flag indicating whether to resolve component styles instead of utilities.
 * @param {Set<string>} [options.warnedVariants] - Unknown variants already reported. Share one Set across
 *   the components and utilities passes so each unknown variant is reported once per compile.
 * @returns {string} The generated CSS output.
 */
export function buildCSS(tree, { isComponents = false, warnedVariants = new Set() } = {}) {
  let cssOutput = "";

  /**
   * The Recursive Walker
   * @param {Object} node - Current branch (e.g., the 'md' object)
   * @param {Array} path - The chain of variants (e.g., ['dark', 'md'])
   */
  function walk(node, path = []) {
    // 1. Process Utilities at this level if they exist
    if (node._utilities && node._utilities.length > 0) {
      // Initialize the variant "tools" for this specific branch
      const tools = path.map((key) => {
        // Own keys only: a class like "constructor:p-2" must not find Object.prototype.constructor
        if (Object.hasOwn(variantHandlers, key)) return variantHandlers[key]();
        // Log a warning (once per unknown variant)
        if (!warnedVariants.has(key)) {
          warnedVariants.add(key);
          logger.warn(`Unknown variant "${key}" detected in class chain "${path.join(":")}". ` + `Classes using this variant are skipped.`);
        }
        return null;
      });

      // One unknown variant invalidates the whole chain: generate no CSS for these classes,
      // nor for deeper chains, which all contain the same unknown variant.
      if (tools.includes(null)) return;

      const rules = node._utilities
        .map((util) => {
          logger.verbose(`Resolve ${util}`);
          const rulesConfig = (isComponents)? resolveCoreComponentsStyle(util) : resolveCoreUtilitiesStyle(util);
          if (!rulesConfig) return null;

          // Generate CSS properties from rules
          return generateCSS(rulesConfig, path, util, tools);
        })
        .filter(Boolean)
        .join("\n\n");

      if (!rules || rules.trim().length === 0) {
        // No valid CSS was generated for these utilities,
        // skip wrapping and move to sub-variants.
      } else {
        // Transform the Wrapper (Inside-Out)
        // e.g., body -> @media { body } -> :where { @media { body } }
        let wrappedOutput = rules;
        for (const tool of [...tools].reverse()) {
          // Indent content for clean nested output
          const indented = wrappedOutput
            .split("\n")
            .map((line) => `  ${line}`)
            .join("\n");
          wrappedOutput = tool.wrapper(indented);
        }

        cssOutput += wrappedOutput + "\n\n";
      }
    }

    // 2. Dive deeper into sub-variants
    for (const key in node) {
      if (key === "_utilities") continue;
      walk(node[key], [...path, key]);
    }
  }

  // Kick off the walk from the root
  walk(tree);
  return cssOutput;
}
