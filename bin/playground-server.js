import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const HOST = '127.0.0.1'; // this computer only, never the network

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
// The page only needs its own folder and the compiler sources
const SERVED = ['playground', 'src'].map((dir) => path.join(ROOT, dir) + path.sep);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

/** File to send for a request URL, or null when it is outside the served folders. */
function resolveFile(url) {
  let pathname;
  try {
    pathname = decodeURIComponent(url.split(/[?#]/)[0]);
  } catch {
    return null; // malformed escape
  }
  if (pathname.includes('\0')) return null;
  if (pathname === '/') return path.join(ROOT, 'playground', 'index.html');
  if (pathname === '/favicon.ico') return path.join(ROOT, 'assets', 'favicon.ico');

  const file = path.join(ROOT, pathname); // resolves any "..", so check the result
  return SERVED.some((dir) => file.startsWith(dir)) ? file : null;
}

export function createPlaygroundServer() {
  return http.createServer((req, res) => {
    const notFound = () => {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('File not found');
    };

    const file = resolveFile(req.url);
    if (!file) return notFound();

    fs.readFile(file, (err, data) => {
      if (err) return notFound();
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
      res.end(data);
    });
  });
}

/** Listen on the first free port from `port` on, and return that port. */
export async function listen(server, port, attempts = 10) {
  for (let last = port + attempts - 1; ; port++) {
    try {
      await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(port, HOST, () => {
          server.off('error', reject);
          resolve();
        });
      });
      return server.address().port;
    } catch (err) {
      if (err.code !== 'EADDRINUSE' || port >= last) throw err;
    }
  }
}
