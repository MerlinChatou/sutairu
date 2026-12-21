/**
 * Nested Grouping Engine
 * Transforms ['dark:md:m-4', 'flex'] into:
 * {
 * _utilities: ['flex'],
 * dark: {
 * md: { _utilities: ['m-4'] }
 * }
 * }
 */
export function groupClassesByVariant(allUniqueClasses) {
  const tree = { _utilities: [] };

  for (const fullClass of allUniqueClasses) {
    const parts = fullClass.split(':');
    const utility = parts.pop();
    const variants = parts; // e.g., ['dark', 'md']

    // Start at the root of the tree
    let currentNode = tree;

    // Traverse (or create) the path for each variant
    for (const variant of variants) {
      // Own keys only, and defineProperty so "constructor" or "__proto__" become plain nodes
      if (!Object.hasOwn(currentNode, variant)) {
        Object.defineProperty(currentNode, variant, {
          value: { _utilities: [] },
          enumerable: true,
          writable: true,
          configurable: true,
        });
      }
      currentNode = currentNode[variant];
    }

     // Push the utility into the leaf node
    if (utility !== '') currentNode._utilities.push(utility);
  }

  return tree;
}