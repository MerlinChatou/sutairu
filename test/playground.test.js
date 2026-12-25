import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { HOST, createPlaygroundServer, listen } from "../bin/playground-server.js";

/** Start a playground server, on any free port by default, closed after the test. */
async function start(t, port = 0) {
  const server = createPlaygroundServer();
  t.after(() => server.close());
  return { server, port: await listen(server, port) };
}

/** http.get sends the path as is, where fetch would resolve the ".." itself. */
function get(port, path) {
  return new Promise((resolve, reject) => {
    http.get({ host: HOST, port, path, agent: false }, (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => resolve({ status: res.statusCode, type: res.headers["content-type"], body }));
    }).on("error", reject);
  });
}

test("playground: serves the page, its styles and the compiler", async (t) => {
  const { port } = await start(t);
  const page = await get(port, "/");
  assert.equal(page.status, 200);
  assert.match(page.type, /^text\/html/);
  assert.match(page.body, /compileCSS/);
  assert.match((await get(port, "/playground/style.min.css?v=1")).type, /^text\/css/);
  assert.match((await get(port, "/src/compiler.js")).type, /^text\/javascript/);
  assert.equal((await get(port, "/playground/missing.js")).status, 404);
});

test("playground: files outside playground/ and src/ are not served", async (t) => {
  const { port } = await start(t);
  const paths = [
    "/../../../../../../../../../../etc/passwd",
    "/package.json",
    "/src/../package.json",
    "/src/%2e%2e/package.json",
    "/src/..%2fpackage.json",
    "/playground/../../package.json",
    "/playground-other/file",
    "/%",
    "/src/%00",
  ];
  for (const path of paths) assert.equal((await get(port, path)).status, 404, path);
});

test("playground: listens on this computer only", async (t) => {
  const { server } = await start(t);
  assert.equal(server.address().address, "127.0.0.1");
});

test("playground: takes the next port when the first is in use", async (t) => {
  const { port } = await start(t);
  const second = await start(t, port);
  assert.ok(second.port > port);
  assert.equal((await get(second.port, "/")).status, 200);
});
