// Production server for Google Cloud Run: serves the static site and runs the API handlers in netlify/functions
// (same handler signature as before: (Request, { ip, params }) => Response).
import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import admin from "./netlify/functions/admin.mjs";
import apply from "./netlify/functions/apply.mjs";
import content from "./netlify/functions/content.mjs";
import media from "./netlify/functions/media.mjs";
import pay from "./netlify/functions/pay.mjs";
import doc from "./netlify/functions/doc.mjs";
import waWebhook from "./netlify/functions/wa-webhook.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 8080;

// Only these top-level folders and file types are public; everything else (source, config) is not served.
const PUBLIC_DIRS = new Set(["admin", "assets", "css", "js"]);
const PUBLIC_TOP_FILE = /^[\w.-]+\.(html|txt|xml|ico|png|svg|webmanifest)$/i;

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".avif": "image/avif", ".ico": "image/x-icon",
  ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".pdf": "application/pdf", ".mp4": "video/mp4",
  ".webmanifest": "application/manifest+json",
};
const COMPRESSIBLE = /^(text\/|application\/(json|xml|manifest)|image\/svg)/;

const ROUTES = [
  [/^\/api\/admin\/.+$/, admin],
  [/^\/api\/pay\/.+$/, pay],
  [/^\/api\/apply$/, apply],
  [/^\/api\/content$/, content],
  [/^\/api\/(wa|meta)-webhook$/, waWebhook],
  [/^\/api\/media\/([^/]+)$/, media, (m) => ({ key: decodeURIComponent(m[1]) })],
  [/^\/api\/doc\/([^/]+)$/, doc, (m) => ({ id: decodeURIComponent(m[1]) })],
];

function baseHeaders(pathname) {
  const h = {
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "x-frame-options": "SAMEORIGIN",
  };
  if (pathname.startsWith("/admin/")) Object.assign(h, { "x-robots-tag": "noindex, nofollow", "cache-control": "no-store" });
  else if (pathname.startsWith("/assets/")) h["cache-control"] = "public, max-age=604800";
  else h["cache-control"] = "public, max-age=0, must-revalidate";
  return h;
}

function clientIp(req) {
  return String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket.remoteAddress || "";
}

async function readBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return Buffer.concat(chunks);
}

async function runHandler(handler, params, req, res, url) {
  const body = req.method === "GET" || req.method === "HEAD" ? undefined : await readBody(req);
  const request = new Request(url, { method: req.method, headers: req.headers, body });
  let response;
  try {
    response = await handler(request, { ip: clientIp(req), params });
  } catch (e) {
    console.error(e);
    response = new Response(JSON.stringify({ error: "Server error." }), { status: 500, headers: { "content-type": "application/json" } });
  }
  const headers = { ...baseHeaders(url.pathname), ...Object.fromEntries(response.headers) };
  const cookies = response.headers.getSetCookie?.() || [];
  if (cookies.length) headers["set-cookie"] = cookies;
  res.writeHead(response.status, headers);
  res.end(req.method === "HEAD" ? undefined : Buffer.from(await response.arrayBuffer()));
}

async function findFile(pathname) {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.some((p) => p.startsWith(".") || p === "..")) return null;
  if (parts.length === 0) parts.push("index.html");
  const base = path.join(ROOT, ...parts);
  let candidates;
  if (PUBLIC_DIRS.has(parts[0])) candidates = [[base, false], [base + ".html", false], [path.join(base, "index.html"), true]];
  else if (parts.length > 1) return null;
  else if (PUBLIC_TOP_FILE.test(parts[0])) candidates = [[base, false]];
  else if (/^[\w-]+$/.test(parts[0])) candidates = [[base + ".html", false]]; // pretty URL: /about -> about.html
  else return null;
  for (const [candidate, isDirIndex] of candidates) {
    try {
      const st = await fs.stat(candidate);
      if (st.isFile()) return { file: candidate, st, isDirIndex };
    } catch {}
  }
  return null;
}

async function sendFile(req, res, found, status, pathname) {
  const type = TYPES[path.extname(found.file).toLowerCase()] || "application/octet-stream";
  const headers = { ...baseHeaders(pathname), "content-type": type, "last-modified": found.st.mtime.toUTCString() };
  if (status === 200 && req.headers["if-modified-since"] && new Date(req.headers["if-modified-since"]) >= new Date(found.st.mtime.toUTCString())) {
    res.writeHead(304, headers);
    return res.end();
  }
  let data = await fs.readFile(found.file);
  if (COMPRESSIBLE.test(type) && /\bgzip\b/.test(req.headers["accept-encoding"] || "") && data.length > 1024) {
    data = zlib.gzipSync(data);
    headers["content-encoding"] = "gzip";
    headers.vary = "accept-encoding";
  }
  headers["content-length"] = data.length;
  res.writeHead(status, headers);
  res.end(req.method === "HEAD" ? undefined : data);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `https://${req.headers.host || "localhost"}`);
    url.protocol = "https:";
    const { pathname } = url;

    for (const [re, handler, toParams] of ROUTES) {
      const m = pathname.match(re);
      if (m) return await runHandler(handler, toParams ? toParams(m) : {}, req, res, url);
    }
    if (pathname.startsWith("/api/")) {
      res.writeHead(404, { "content-type": "application/json" });
      return res.end(JSON.stringify({ error: "Not found." }));
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405);
      return res.end();
    }

    let decoded;
    try { decoded = decodeURIComponent(pathname); } catch { decoded = "/"; }
    const found = await findFile(decoded);
    if (found?.isDirIndex && !decoded.endsWith("/")) {
      res.writeHead(301, { location: decoded + "/" + url.search });
      return res.end();
    }
    if (found) return await sendFile(req, res, found, 200, decoded);
    const notFoundPage = path.join(ROOT, "404.html");
    return await sendFile(req, res, { file: notFoundPage, st: await fs.stat(notFoundPage) }, 404, decoded);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
});

server.listen(PORT, () => console.log(`Listening on ${PORT}`));
