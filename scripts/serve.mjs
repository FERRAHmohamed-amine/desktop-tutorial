#!/usr/bin/env node
/**
 * Zero-dependency static file server for the tutorial dashboard.
 *
 * Serves the contents of `src/` with safe path resolution and correct MIME
 * types. Designed for local previews, smoke tests, and offline workshops.
 *
 * Usage:
 *   npm start               # http://127.0.0.1:4173
 *   PORT=8080 npm start     # custom port
 */
import { createReadStream, realpathSync } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CURRENT_FILE = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(CURRENT_FILE), "..");

export const DEFAULT_ROOT = path.join(PROJECT_ROOT, "src");
export const DEFAULT_HOST = "127.0.0.1";
export const DEFAULT_PORT = 4173;

const MIME_TYPES = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".mjs", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".map", "application/json; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".webp", "image/webp"],
  [".avif", "image/avif"],
  [".gif", "image/gif"],
  [".ico", "image/x-icon"],
  [".txt", "text/plain; charset=utf-8"],
  [".md", "text/markdown; charset=utf-8"],
  [".xml", "application/xml; charset=utf-8"],
  [".woff", "font/woff"],
  [".woff2", "font/woff2"],
  [".ttf", "font/ttf"],
  [".otf", "font/otf"],
  [".webmanifest", "application/manifest+json"],
]);

const ERROR_MESSAGES = {
  400: "Bad Request",
  403: "Forbidden",
  404: "Not Found",
  405: "Method Not Allowed",
  500: "Internal Server Error",
};

/**
 * Resolve a request URL to a file inside `rootDir`.
 * Returns `{ status: 200, filePath }` or `{ status: 400 | 403 | 404 }`.
 */
export function resolveRequestPath(rootDir, requestUrl) {
  const resolvedRoot = path.resolve(rootDir);
  let pathname;

  try {
    pathname = decodeURIComponent(new URL(requestUrl || "/", "http://localhost").pathname);
  } catch {
    return { status: 400 };
  }

  if (pathname.includes("\0")) {
    return { status: 400 };
  }

  const segments = pathname.split(/[\\/]+/);
  if (segments.includes("..")) {
    return { status: 403 };
  }

  const relativePath = pathname.replace(/^[/\\]+/, "");
  const filePath = path.resolve(resolvedRoot, relativePath);
  const isInsideRoot = filePath === resolvedRoot || filePath.startsWith(resolvedRoot + path.sep);

  if (!isInsideRoot) {
    return { status: 403 };
  }

  return { status: 200, filePath };
}

function sendError(res, status, method = "GET") {
  const message = ERROR_MESSAGES[status] || "Error";
  const isNotFound = status === 404;
  const body = isNotFound
    ? [
        "<!doctype html>",
        '<html lang="en">',
        "<head>",
        '<meta charset="utf-8">',
        "<title>404 - Page not found</title>",
        "</head>",
        "<body>",
        "<h1>404 - Page not found</h1>",
        '<p>The requested page does not exist. <a href="/">Back to the dashboard</a>.</p>',
        "</body>",
        "</html>",
        "",
      ].join("\n")
    : `${status} ${message}\n`;

  res.writeHead(status, {
    "Content-Type": isNotFound ? "text/html; charset=utf-8" : "text/plain; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });

  res.end(method === "HEAD" ? undefined : body);
}

/**
 * Create (but do not start) an HTTP server that serves `rootDir`.
 */
export function createStaticServer(rootDir = DEFAULT_ROOT) {
  const resolvedRoot = path.resolve(rootDir);

  return createServer(async (req, res) => {
    const method = req.method || "GET";

    if (method !== "GET" && method !== "HEAD") {
      res.writeHead(405, {
        Allow: "GET, HEAD",
        "Content-Type": "text/plain; charset=utf-8",
      });
      res.end("Method Not Allowed\n");
      return;
    }

    const resolution = resolveRequestPath(resolvedRoot, req.url || "/");
    if (resolution.status !== 200) {
      sendError(res, resolution.status, method);
      return;
    }

    let filePath = resolution.filePath;

    try {
      let info = await stat(filePath);

      if (info.isDirectory()) {
        filePath = path.join(filePath, "index.html");
        info = await stat(filePath);
      }

      if (!info.isFile()) {
        sendError(res, 404, method);
        return;
      }

      const contentType =
        MIME_TYPES.get(path.extname(filePath).toLowerCase()) || "application/octet-stream";

      res.writeHead(200, {
        "Content-Type": contentType,
        "Content-Length": info.size,
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
      });

      if (method === "HEAD") {
        res.end();
        return;
      }

      const stream = createReadStream(filePath);
      stream.on("error", () => res.destroy());
      stream.pipe(res);
    } catch (error) {
      if (error && (error.code === "ENOENT" || error.code === "ENOTDIR")) {
        sendError(res, 404, method);
      } else if (error && error.code === "EACCES") {
        sendError(res, 403, method);
      } else {
        sendError(res, 500, method);
      }
    }
  });
}

/**
 * Start the static server and resolve once it is listening.
 */
export async function startServer({
  root = DEFAULT_ROOT,
  port = DEFAULT_PORT,
  host = DEFAULT_HOST,
} = {}) {
  const server = createStaticServer(root);

  await new Promise((resolve, reject) => {
    const onError = (error) => {
      server.off("listening", onListening);
      reject(error);
    };
    const onListening = () => {
      server.off("error", onError);
      resolve();
    };

    server.once("error", onError);
    server.once("listening", onListening);
    server.listen(port, host);
  });

  return server;
}

function isMainModule() {
  if (!process.argv[1]) {
    return false;
  }

  try {
    return realpathSync(CURRENT_FILE) === realpathSync(process.argv[1]);
  } catch {
    return false;
  }
}

if (isMainModule()) {
  const rawPort = process.env.PORT;
  const port = rawPort === undefined || rawPort === "" ? DEFAULT_PORT : Number(rawPort);

  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    console.error(`Invalid PORT "${rawPort}". Use an integer between 0 and 65535.`);
    process.exit(1);
  }

  try {
    const server = await startServer({ port });
    const address = server.address();
    const activePort = address && typeof address === "object" ? address.port : port;

    console.log(`Serving src/ at http://${DEFAULT_HOST}:${activePort} (press Ctrl+C to stop)`);

    const shutdown = () => {
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(0), 2000).unref();
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    if (error && error.code === "EADDRINUSE") {
      console.error(`Port ${port} is already in use. Try another one: PORT=8080 npm start`);
    } else {
      console.error(`Failed to start the server: ${error.message}`);
    }
    process.exit(1);
  }
}
