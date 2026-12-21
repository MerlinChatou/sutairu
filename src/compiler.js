import { groupClassesByVariant } from "./grouper.js";
import { buildCSS } from "./walker.js";

export function compileCSS(classes) {
  const tree = groupClassesByVariant(classes);
  const warnedVariants = new Set();
  const componentsCSS = buildCSS(tree, { isComponents: true, warnedVariants });
  const utilitiesCSS = buildCSS(tree, { warnedVariants });
  return `@layer components {\n ${componentsCSS}\n}\n\n@layer utilities {\n${utilitiesCSS}}`;
}