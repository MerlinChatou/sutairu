#!/usr/bin/env node

// ./bin/cli.js
import { watch } from "chokidar";
import path from "node:path";
import { getResolvedConfig, version } from "../src/config.js";
import { writeThemesJson } from "../src/utils/writeThemesJson.js";
import { logger } from "../src/utils/logger.js";
import { scanFile, generateCSS, resetFileClassMap, forgetFile } from "../src/processor.js";
import { processSafelist } from "../src/safelist.js";
import { report } from "../src/utils/report.js";

let watcher = null;

// Load Config
const config = await getResolvedConfig();
const safeList = processSafelist(config);


// Initialize Logger
logger.init(config.verbose, config.label);
logger.verbose(`Sutairu is running in: ${process.cwd()}`);
logger.info(`Sutairu v${version} CSS active!\n`);

// Write themes in json if requested
await writeThemesJson(config);

// Helper to check if a file should be processed
const isTargetFile = (filePath) => {
  const ext = path.extname(filePath).slice(1).toLowerCase();
  return config.extensions.includes(ext);
};


/**
 * The core function that handles the rebuild logic
 */
let compilationTimer = null;
const DEBOUNCE_DELAY = 100; // milliseconds
async function triggerCompilation(updateStart, reason) {
  // Clear any existing scheduled compilation
  if (compilationTimer) clearTimeout(compilationTimer);

  compilationTimer = setTimeout(async () => {
    logger.verbose(`New compilation on ${reason} - Rebuilding...`);
    
    // Run CSS generation
    const stats = await generateCSS(config, safeList);
    
    // Report performance
    const updateEnd = performance.now();
    stats.duration = (updateEnd - updateStart).toFixed(1);
    report(stats);
    
    compilationTimer = null;
  }, DEBOUNCE_DELAY);
}


async function startWatcher() {
  const startTime = performance.now();

  // If a watcher already exists, shut it down properly
  if (watcher) {
    await watcher.close();
    resetFileClassMap();
  }

  // Configure Watcher (Watching directories directly for better reliability)
  watcher = watch(config.watchDirs, {
    cwd: process.cwd(),
    ignored: [
      /(^|[\/\\])\../, // ignore dotfiles
      "**/node_modules/**",
      "**/.svelte-kit/**",
    ],
    persistent: true,
    ignoreInitial: false,
    // Delayed "add" events could arrive after "ready", so --once reads files as found
    awaitWriteFinish: config.once ? false : {
      stabilityThreshold: 200,
      pollInterval: 100,
    },
  });

  // 4. Event Handlers
  watcher
    .on("add", (filePath) => {
      const updateStart = performance.now();      
      if (isTargetFile(filePath)) {
        // If verbose is required display parsed file
        logger.verbose(`[NEW] Monitoring: ${filePath}`);
        scanFile(filePath);
        // In --once mode, a single build runs on "ready" after the initial scan
        if (!config.once) triggerCompilation(updateStart, "file added");
      }
    })
    .on("ready", async () => {
      if (!config.once) return;
      // Initial scan done: build once, report and stop watching so the process exits
      await watcher.close();
      const stats = await generateCSS(config, safeList);
      stats.duration = (performance.now() - startTime).toFixed(1);
      report(stats);
    })
    .on("change", async (filePath) => {
      const updateStart = performance.now();
      if (isTargetFile(filePath)) {
        logger.verbose(`[UPDATE] Monitoring: ${filePath}`);
        scanFile(filePath);
        triggerCompilation(updateStart, "file change");
      }
    })
    .on("unlink", async (filePath) => {
      const updateStart = performance.now();
      if (isTargetFile(filePath)) {
        logger.verbose(`[DELETED] Monitoring: ${filePath}`);
        forgetFile(filePath);
        triggerCompilation(updateStart, "file deleted");
      }
    })
    .on("error", (error) => logger.error(`Watcher error: ${error}`));
}

startWatcher();
