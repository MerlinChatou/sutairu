/**
 * Token-based class extraction.
 *
 * Instead of looking for class="…" attributes, every token of a scanned file
 * that could be a Sutairu class is kept, whatever surrounds it (quotes,
 * backticks, brackets, whitespace). The compiler then keeps only the classes
 * it knows, so a false positive (the word "flex" in a sentence) costs at most
 * a few bytes of CSS.
 *
 * This finds classes in HTML attributes, JSX expressions, Svelte 5 class
 * lists/objects, class: directives, Vue :class bindings, clsx()/cn() calls,
 * ternaries and plain strings in .js/.ts files.
 */
import { variantHandlers } from "./variants/index.js";

// A run of characters that can appear in a class name. Anything else
// (whitespace, quotes, backticks, braces, = < > ; ? & | + $ @ \ ^ ~) separates tokens.
// "*" is kept only for the children variant ("*:mb-4"); any other "*" still splits (see splitStars).
const RUN = /[A-Za-z0-9_\-:!.\/%()\[\],#*]+/g;

// What a kept class must look like: optional "!" and "-", then a lowercase letter,
// and no uppercase anywhere (this drops camelCase / CONSTANT identifiers).
const SHAPE = /^!?-?[a-z][a-z0-9_\-:!.\/%()\[\],#]*$/;

const MAX_LENGTH = 256;

// A run that needs no trimming, splitting or variant check.
const CLEAN = /^!?-?[a-z][^:,*]*[a-z0-9%]$/;

// A "*" variant segment: "*" alone between the start or ":" and a following ":".
const STAR_VARIANT = /(^|:)\*(?=:)/g;
const UPPER = /[A-Z]/;

/** True when ( ) and [ ] are balanced and properly nested. */
function isBalanced(token) {
  const stack = [];
  for (const ch of token) {
    if (ch === "(" || ch === "[") stack.push(ch);
    else if (ch === ")" || ch === "]") {
      if (stack.pop() !== (ch === ")" ? "(" : "[")) return false;
    }
  }
  return stack.length === 0;
}

/** Split on commas that are not inside ( ) or [ ]. */
function splitTopLevelCommas(run) {
  if (!run.includes(",")) return [run];
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < run.length; i++) {
    const ch = run[i];
    if (ch === "(" || ch === "[") depth++;
    else if ((ch === ")" || ch === "]") && depth > 0) depth--;
    else if (ch === "," && depth === 0) {
      parts.push(run.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(run.slice(start));
  return parts;
}

/** Strip the wrapping punctuation a token picks up from code or prose. */
function trimToken(token) {
  let prev;
  do {
    prev = token;
    // Svelte directive: class:bg-accent/8={x}
    if (token.startsWith("class:")) token = token.slice(6);
    // Leading ( [ . , : / #   → ".flex" (selectors), ":class" (Vue), "[flex" (arrays)
    token = token.replace(/^[(\[.,:\/#]+/, "");
    // Trailing ( [ . , : -    → "p:" (object keys), "clsx(", "end.", "bg-${…}"
    token = token.replace(/[(\[.,:-]+$/, "");
    // Trailing ) or ] that closes nothing → "'a')" leftovers
    if (/[)\]]$/.test(token) && !isBalanced(token)) token = token.slice(0, -1);
  } while (token !== prev);
  return token;
}

/**
 * Keep "*" only where it is a whole variant segment ("*:mb-4", "md:*:p-2").
 * Any other "*" (markdown **bold**, count*2, "**:x") separates tokens as before.
 * @param {string} token - A trimmed token.
 * @returns {string[]} The token itself, or the trimmed pieces between its "*".
 */
function splitStars(token) {
  if (!token.includes("*")) return [token];
  if (!token.replace(STAR_VARIANT, "$1").includes("*")) return [token];
  return token.split("*").map(trimToken);
}

/** Every segment before the last ":" must be a known variant. */
function hasKnownVariants(token) {
  if (!token.includes(":")) return true;
  const parts = token.split(":");
  const utility = parts.pop();
  if (utility === "") return false;
  return parts.every((variant) => Object.hasOwn(variantHandlers, variant));
}

/**
 * Extract every candidate class from a file's content.
 * @param {string} content - Raw file content.
 * @returns {Set<string>} Candidate classes (unknown ones are dropped later by the compiler).
 */
export function extractClasses(content) {
  const classes = new Set();
  for (const [run] of content.matchAll(RUN)) {
    // Fast path: most runs are already a bare word (no ":" or ",", no wrapping punctuation)
    if (CLEAN.test(run)) {
      if (run.length > 1 && run.length <= MAX_LENGTH && !UPPER.test(run) && isBalanced(run)) classes.add(run);
      continue;
    }
    for (const part of splitTopLevelCommas(run)) {
      for (const token of splitStars(trimToken(part))) {
        if (
          token.length > 1 &&
          token.length <= MAX_LENGTH &&
          // "*" variant segments stand in for a letter so SHAPE stays strict
          SHAPE.test(token.replace(STAR_VARIANT, "$1x")) &&
          isBalanced(token) &&
          hasKnownVariants(token)
        ) {
          classes.add(token);
        }
      }
    }
  }
  return classes;
}
