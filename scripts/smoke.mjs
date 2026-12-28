#!/usr/bin/env node
/**
 * Smoke tests for the static dashboard.
 *
 * Boots the zero-dependency server on an ephemeral port, requests every
 * critical asset, and verifies that unknown routes and path traversal
 * attempts are rejected.
 *
 * Usage: npm test
 */
import { createStaticServer } from "./serve.mjs";

const server = createStaticServer();
await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", resolve);
});

const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;
const results = [];

async function check(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
  } catch (error) {
    results.push({ name, ok: false, message: error.message });
  }
}

async function expectAsset(pathname, expectedType, expectedSnippets) {
  const response = await fetch(`${baseUrl}${pathname}`);
  const contentType = response.headers.get("content-type") || "";
  const body = await response.text();

  if (response.status !== 200) {
    throw new Error(`expected status 200 for ${pathname}, received ${response.status}`);
  }
  if (!contentType.includes(expectedType)) {
    throw new Error(`expected content type "${expectedType}" for ${pathname}, received "${contentType}"`);
  }
  for (const snippet of expectedSnippets) {
    if (!body.includes(snippet)) {
      throw new Error(`expected ${pathname} to include "${snippet}"`);
    }
  }
}

await check("GET / serves the tutorial dashboard", async () => {
  await expectAsset("/", "text/html", [
    "<!doctype html>",
    'lang="en"',
    "Git &amp; GitHub Desktop Tutorial Dashboard",
    'id="main"',
  ]);
});

await check("GET /css/styles.css serves the theme tokens", async () => {
  await expectAsset("/css/styles.css", "text/css", [
    ":root",
    '[data-theme="dark"]',
    ".command-card",
  ]);
});

await check("GET /js/app.js serves the interactive logic", async () => {
  await expectAsset("/js/app.js", "text/javascript", [
    "const COMMANDS = [",
    "initializeTheme",
    "renderCommands",
  ]);
});

await check("GET /assets/favicon.svg serves the site icon", async () => {
  await expectAsset("/assets/favicon.svg", "image/svg+xml", ["<svg"]);
});

await check("HEAD / returns headers without a body", async () => {
  const response = await fetch(`${baseUrl}/`, { method: "HEAD" });
  const body = await response.text();

  if (response.status !== 200) {
    throw new Error(`expected status 200 for HEAD /, received ${response.status}`);
  }
  if (body.length !== 0) {
    throw new Error("expected an empty body for a HEAD request");
  }
});

await check("Unknown routes return 404", async () => {
  const response = await fetch(`${baseUrl}/missing-page.html`);
  if (response.status !== 404) {
    throw new Error(`expected status 404, received ${response.status}`);
  }
});

await check("Path traversal attempts are blocked", async () => {
  const response = await fetch(`${baseUrl}/..%2fpackage.json`);
  const body = await response.text();

  if (response.status !== 403 && response.status !== 404) {
    throw new Error(`expected status 403 or 404, received ${response.status}`);
  }
  if (body.includes('"desktop-tutorial"')) {
    throw new Error("a file outside src/ was exposed");
  }
});

await check("Unsupported methods return 405", async () => {
  const response = await fetch(`${baseUrl}/`, { method: "POST" });
  if (response.status !== 405) {
    throw new Error(`expected status 405, received ${response.status}`);
  }
  if (response.headers.get("allow") !== "GET, HEAD") {
    throw new Error("expected an Allow header listing GET and HEAD");
  }
});

let failed = 0;

for (const result of results) {
  if (result.ok) {
    console.log(`[ok]   ${result.name}`);
  } else {
    failed += 1;
    console.log(`[fail] ${result.name}`);
    console.log(`       ${result.message}`);
  }
}

server.closeAllConnections?.();
await new Promise((resolve) => server.close(resolve));

if (failed > 0) {
  console.error(`\nSmoke test failed: ${failed} of ${results.length} checks failed.`);
  process.exit(1);
}

console.log(`\nSmoke test passed: ${results.length} checks.`);
