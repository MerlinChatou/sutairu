// ./src/utils/tree-shake.js
//
// Removes the custom properties (CSS variables) that nothing reads.
//
// Theme files define hundreds of variables (8 button colours x 28 states, hljs
// colours, prose spacing...), but a page usually needs only a few of them.
// Starting from "roots" (every var() read by the generated CSS, the static
// files that are always shipped, and the --tokens found in the user's files),
// the shaker follows the var() references between definitions and drops every
// definition that cannot be reached.
//
// Only the "prunable" files are rewritten (component-level theme files and
// base/theme-defaults.css). Variables defined anywhere else are never removed.

import { transform } from "lightningcss";

const VAR_IN_TEXT = /var\(\s*(--[\w-]+)/g;
const VAR_IN_AST = /"type":"var","value":\{"name":\{"ident":"(--[^"]+)"/g;

/** Every variable read with var() in a piece of CSS text. */
export function collectVarRefs(text, into = new Set()) {
  for (const m of text.matchAll(VAR_IN_TEXT)) into.add(m[1]);
  return into;
}

/**
 * Every --token found in a user file (HTML, JS, ...). Broader than var():
 * style="--su-accent: red", setProperty("--su-accent", ...), a CSS-in-JS var().
 */
const TOKEN_IN_SOURCE = /--[a-zA-Z][\w-]*/g;
export function collectVarTokens(text, into = new Set()) {
  for (const m of text.matchAll(TOKEN_IN_SOURCE)) into.add(m[0]);
  return into;
}

function refsOf(declaration) {
  const refs = [];
  for (const m of JSON.stringify(declaration.value).matchAll(VAR_IN_AST)) refs.push(m[1]);
  return refs;
}

// The dependency graph of a prunable file only depends on its content:
// computed once per content and reused on each rebuild in watch mode.
const graphCache = new Map();

function analyse(file, css) {
  if (graphCache.has(css)) return graphCache.get(css);
  const defs = new Map(); // variable -> Set of variables its value reads
  const roots = new Set(); // variables read by ordinary declarations
  transform({
    filename: file,
    code: Buffer.from(css),
    visitor: {
      Declaration(decl) {
        if (decl.property === "custom") {
          const name = decl.value.name;
          if (!defs.has(name)) defs.set(name, new Set());
          for (const ref of refsOf(decl)) defs.get(name).add(ref);
        } else {
          for (const ref of refsOf(decl)) roots.add(ref);
        }
      },
    },
  });
  const result = { defs, roots };
  graphCache.set(css, result);
  return result;
}

/**
 * @param {Object} options
 * @param {string[]} options.keep - CSS texts shipped as they are; every var() they read is a root.
 * @param {{file: string, css: string}[]} options.prune - CSS files whose unused variable definitions are removed.
 * @param {Iterable<string>} [options.roots] - Extra variables to keep (user tokens, safelist).
 * @returns {{css: string[], kept: Set<string>, removed: number}} The pruned CSS of each prunable file, in order.
 */
export function shakeVariables({ keep, prune, roots = [] }) {
  const reachable = new Set(roots);
  for (const text of keep) collectVarRefs(text, reachable);

  const graph = new Map();
  for (const { file, css } of prune) {
    const { defs, roots: fileRoots } = analyse(file, css);
    fileRoots.forEach((r) => reachable.add(r));
    for (const [name, deps] of defs) {
      if (!graph.has(name)) graph.set(name, new Set());
      deps.forEach((d) => graph.get(name).add(d));
    }
  }

  // Follow var() references from the roots
  const queue = [...reachable];
  while (queue.length) {
    for (const dep of graph.get(queue.pop()) ?? []) {
      if (!reachable.has(dep)) {
        reachable.add(dep);
        queue.push(dep);
      }
    }
  }

  let removed = 0;
  const css = prune.map(({ file, css: source }) =>
    transform({
      filename: file,
      code: Buffer.from(source),
      visitor: {
        Declaration(decl) {
          if (decl.property === "custom" && !reachable.has(decl.value.name)) {
            removed++;
            return [];
          }
        },
      },
    }).code.toString()
  );

  return { css, kept: reachable, removed };
}
