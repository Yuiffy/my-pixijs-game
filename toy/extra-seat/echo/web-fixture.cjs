// Serve only an exported Echo directory. An actual origin exercises
// fetch, HTTP caching, WebGL image security and relative asset paths.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { gzipSync } = require("node:zlib");

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".bin": "application/octet-stream",
  ".mp3": "audio/mpeg",
};

async function serveEcho(file) {
  const dir = path.dirname(path.resolve(file));
  const base = "/games/extra-seat-echo/";
  const requests = [];
  const cache = new Map();
  const faults = new Map();
  const server = http.createServer((req, res) => {
    const { pathname } = new URL(req.url, "http://127.0.0.1");
    if (pathname === "/favicon.ico") {
      res.writeHead(204).end();
      return;
    }
    const name = pathname.slice(base.length);
    const root = name === "play.html";
    if (!pathname.startsWith(base) || (!root && !/^esa-assets\/[a-f0-9]{24}\.(css|js|webp|jpg|png|bin|mp3)$/.test(name))) {
      res.writeHead(404).end();
      return;
    }
    const full = path.join(dir, name);
    if (!fs.existsSync(full)) {
      res.writeHead(404).end();
      return;
    }
    const ext = path.extname(name);
    const gzip = (root || ext === ".js" || ext === ".css") && req.headers["accept-encoding"]?.includes("gzip");
    const encoding = gzip ? "gzip" : "raw";
    const cacheKey = `${name}/${encoding}`;
    if (!cache.has(cacheKey)) {
      const raw = fs.readFileSync(full);
      cache.set(cacheKey, { raw, body: gzip ? gzipSync(raw, { level: 6 }) : raw });
    }
    const { raw, body } = cache.get(cacheKey);
    const rule = req.url.includes("?_retry=") ? undefined : faults.get(name);
    const send = () => {
      if (res.destroyed) return;
      const status = rule?.status || 200;
      const payload = status !== 200 ? Buffer.alloc(0)
        : rule?.empty ? (gzip ? gzipSync("") : Buffer.alloc(0))
        : rule?.zeros ? Buffer.alloc(body.length)
        : rule?.short ? body.subarray(0, body.length - 1) : body;
      requests.push({ name, raw: raw.length, bytes: payload.length, status, retry: req.url.includes("?_retry=") });
      res.writeHead(status, {
        "Content-Type": types[ext],
        "Content-Length": payload.length,
        "Cache-Control": root || rule ? "no-store" : "public,max-age=3600,immutable",
        "X-Content-Type-Options": "nosniff",
        ...(gzip ? { "Content-Encoding": "gzip" } : {}),
      });
      res.end(req.method === "HEAD" ? undefined : payload);
    };
    if (rule?.delay) setTimeout(send, rule.delay);
    else send();
  });
  const close = () => {
    server.close();
    server.closeAllConnections();
  };
  await new Promise((ok, fail) => {
    server.once("error", fail).listen(0, "127.0.0.1", ok);
  });
  const url = `http://127.0.0.1:${server.address().port}${base}play.html`;
  try {
    assert.equal((await fetch(url, { method: "HEAD" })).status, 200);
    requests.length = 0;
    return { url, close, faults, requests };
  } catch (error) {
    close();
    throw error;
  }
}
module.exports = { serveEcho };
