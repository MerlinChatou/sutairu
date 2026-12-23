import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

// Static CSS paths are relative to the library's "src" folder, not the user's cwd
const SRC_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// One entry per file: in watch mode a later build can ask for files
// (a loader, the tooltip) that the first build did not need.
const cache = new Map();

/** Reads one static CSS file, e.g. "base/reset.css" or "themes/sutairu/core.css". */
export async function readStatic(relPath) {
  if (!cache.has(relPath)) {
    const absolutePath = path.resolve(SRC_ROOT, relPath.replace('./', ''));
    cache.set(relPath, await fs.readFile(absolutePath, 'utf-8').catch((error) => {
      console.error(`[SUTAIRU] Error loading static CSS: ${error.message}`);
      return '';
    }));
  }
  return cache.get(relPath);
}

export async function getStaticStyles(relativePaths) {
  return (await Promise.all(relativePaths.map(readStatic))).join('\n');
}
