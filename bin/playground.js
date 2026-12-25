#!/usr/bin/env node

import { exec } from 'node:child_process';
import { HOST, createPlaygroundServer, listen } from './playground-server.js';

const PORT = 3000;

try {
  const port = await listen(createPlaygroundServer(), PORT);
  const url = `http://${HOST}:${port}`;
  if (port !== PORT) console.log(`Port ${PORT} is in use, using ${port} instead.`);
  console.log(`Sutairu Playground running at ${url}`);

  // Automatically open the browser
  const start = (process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open');
  exec(`${start} ${url}`);
} catch (err) {
  console.error(`Could not start the playground: ${err.message}`);
  process.exitCode = 1;
}
