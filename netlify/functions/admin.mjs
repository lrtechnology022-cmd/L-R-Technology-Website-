// Super admin API: login, session check, save content, upload images, change password.
import crypto from "node:crypto";
import {
  siteStore, mediaStore, json, safeEqual, signSession, readSession, hashPassword, checkPassword,
} from "../lib/auth.mjs";

export const config = { path: "/api/admin/*" };

const KEYS = ["team", "vac", "certs", "logos", "products", "clients", "impact"];
const SESSION_HOURS = 12;
const MAX_TRIES = 8;
const LOCK_MS = 15 * 60 * 1000;

const adminUser = () => (process.env.ADMIN_USER || "admin").trim();
const getAuth = async () => (await siteStore().get("auth", { type: "json" })) || { v: 0 };

async function currentSession(req) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const s = readSession(token);
  if (!s) return null;
  const auth = await getAuth();
  return (auth.v || 0) === s.v ? s : null;
}

async function verifyPassword(password) {
  const auth = await getAuth();
  if (auth.hash) return checkPassword(password, auth.hash);
  const envPw = process.env.ADMIN_PASSWORD || "";
  return envPw.length > 0 && safeEqual(password, envPw);
}

export default async (req, context) => {
  const action = new URL(req.url).pathname.split("/").pop();
  const store = siteStore();

  if (req.method === "POST" && action === "login") {
    const ipKey = "ratelimit/" + crypto.createHash("sha256").update(context.ip || "unknown").digest("hex").slice(0, 20);
    let rl = (await store.get(ipKey, { type: "json" })) || { n: 0, t: Date.now() };
    if (Date.now() - rl.t > LOCK_MS) rl = { n: 0, t: Date.now() };
    if (rl.n >= MAX_TRIES) return json({ error: "Too many failed attempts. Please try again in 15 minutes." }, 429);

    const { username = "", password = "" } = await req.json().catch(() => ({}));
    const ok = safeEqual(String(username).trim().toLowerCase(), adminUser().toLowerCase()) && (await verifyPassword(String(password)));
    if (!ok) {
      rl.n += 1;
      await store.setJSON(ipKey, rl);
      await new Promise((r) => setTimeout(r, 700));
      return json({ error: "Wrong username or password." }, 401);
    }
    await store.delete(ipKey);
    const auth = await getAuth();
    const token = signSession({ u: adminUser(), v: auth.v || 0, exp: Date.now() + SESSION_HOURS * 3600e3 });
    return json({ token, user: adminUser() });
  }

  const session = await currentSession(req);
  if (!session) return json({ error: "Please log in again." }, 401);

  if (req.method === "GET" && action === "me") return json({ user: session.u });

  if (req.method === "PUT" && action === "content") {
    const { key, items } = await req.json().catch(() => ({}));
    if (!KEYS.includes(key) || !Array.isArray(items)) return json({ error: "Invalid content." }, 400);
    const content = (await store.get("content", { type: "json" })) || {};
    content[key] = items;
    content.updated = new Date().toISOString();
    await store.setJSON("content", content);
    return json({ ok: true, updated: content.updated });
  }

  if (req.method === "POST" && action === "upload") {
    const { name = "image", type = "", data = "" } = await req.json().catch(() => ({}));
    if (!/^image\/(png|jpeg|webp|gif)$/.test(type)) return json({ error: "Please upload a PNG, JPG, WEBP or GIF image." }, 400);
    const buf = Buffer.from(String(data), "base64");
    if (!buf.length || buf.length > 4_000_000) return json({ error: "Image must be smaller than 4 MB." }, 413);
    const safe = String(name).toLowerCase().replace(/\.[a-z0-9]+$/, "").replace(/[^a-z0-9]+/g, "-").slice(0, 40) || "image";
    const key = crypto.randomBytes(6).toString("hex") + "-" + safe;
    await mediaStore().set(key, buf, { metadata: { type } });
    return json({ url: "/api/media/" + key });
  }

  if (req.method === "POST" && action === "password") {
    const { current = "", next = "" } = await req.json().catch(() => ({}));
    if (!(await verifyPassword(String(current)))) return json({ error: "Current password is wrong." }, 400);
    if (String(next).length < 10) return json({ error: "New password must be at least 10 characters." }, 400);
    const auth = await getAuth();
    await store.setJSON("auth", { hash: hashPassword(String(next)), v: (auth.v || 0) + 1, changed: new Date().toISOString() });
    return json({ ok: true });
  }

  return json({ error: "Not found." }, 404);
};
