/**
 * "*:" — style the direct children of the element carrying the class.
 *   <ul class="*:mb-2">  →  :where(.\*\:mb-2) > * { margin-bottom: … }
 *
 * The parent is wrapped in :where(), so the rule has specificity (0,0,0) and a
 * utility placed on the child itself (class="mb-0") always wins.
 * Put "dark:" after it ("*:dark:mb-2"): the dark wrapper then lands inside the
 * :where() too. "dark:*:mb-2" adds (0,1,0) and ties with the child's own class.
 */
export default function children() {
  return {
    wrapper: (content) => content,
    selector: (sel) => `:where(${sel}) > *`,
  };
}
