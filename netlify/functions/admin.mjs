// Super admin API: login, session check, save content, upload images, change password.
import crypto from "node:crypto";
import {
  siteStore, mediaStore, appsStore, json, safeEqual, signSession, readSession, hashPassword, checkPassword,
  APP_FIELDS, APP_STATUSES, cleanApp, newAppId, payStore, getPayConfig, sealSecret, openSecret, payMode, PAY_DEFAULTS,
  docStore, cleanDoc, fyOf, listDocs, BILL_DEFAULTS,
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
    let value = items;
    if (key === "settings") {
      if (!items || typeof items !== "object" || Array.isArray(items)) return json({ error: "Invalid settings." }, 400);
      const img = String(items.sigImg || "");
      if (img && !/^\/api\/media\/[a-z0-9-]+$/.test(img)) return json({ error: "Invalid signature image." }, 400);
      value = { sigImg: img, sigName: String(items.sigName || "").slice(0, 80), sigTitle: String(items.sigTitle || "").slice(0, 80) };
    } else if (!KEYS.includes(key) || !Array.isArray(items)) return json({ error: "Invalid content." }, 400);
    if (key === "certs") {
      const seen = new Set();
      for (const c of items) {
        const no = String(c?.no || "").trim().toUpperCase();
        if (!no) return json({ error: "Every certificate needs a number." }, 400);
        if (seen.has(no)) return json({ error: `Certificate number ${no} is used twice.` }, 400);
        seen.add(no);
      }
    }
    const content = (await store.get("content", { type: "json" })) || {};
    content[key] = value;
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

  if (action === "apps") return handleApps(req);

  // ---------- Payment gateway settings (Razorpay). The secret is never sent back. ----------
  if (action === "payment" && req.method === "GET") {
    const c = await getPayConfig();
    return json({ enabled: !!c.enabled, keyId: c.keyId, hasSecret: !!c.secret, name: c.name, min: c.min, max: c.max, mode: payMode(c.keyId) });
  }
  if (action === "payment" && req.method === "PUT") {
    const b = await req.json().catch(() => ({}));
    const cur = await getPayConfig();
    const keyId = String(b.keyId ?? cur.keyId).trim();
    const newSecret = String(b.secret || "").trim();
    if (keyId && !/^rzp_(test|live)_[A-Za-z0-9]{6,40}$/.test(keyId)) return json({ error: "The Key ID should look like rzp_live_XXXXXXXX or rzp_test_XXXXXXXX." }, 400);
    if (newSecret && !/^[A-Za-z0-9]{10,64}$/.test(newSecret)) return json({ error: "The Key Secret does not look right. Copy it again from the Razorpay dashboard." }, 400);
    const secretPlain = newSecret || openSecret(cur.secret);
    const min = Math.max(1, Number(b.min) || 1), max = Math.max(min, Number(b.max) || 500000);
    const enabled = !!b.enabled;
    if (enabled && (!keyId || !secretPlain)) return json({ error: "Add both the Key ID and the Key Secret before turning payments on." }, 400);
    if (keyId && secretPlain && (newSecret || keyId !== cur.keyId)) {
      const r = await fetch("https://api.razorpay.com/v1/orders?count=1", {
        headers: { authorization: "Basic " + Buffer.from(keyId + ":" + secretPlain).toString("base64") },
      }).catch(() => null);
      if (!r) return json({ error: "Could not reach Razorpay to check the keys. Please try again." }, 502);
      if (r.status === 401) return json({ error: "Razorpay rejected these keys. Check that the Key ID and Key Secret belong together." }, 400);
    }
    await store.setJSON("payment", {
      enabled, keyId, secret: secretPlain ? sealSecret(secretPlain) : "",
      name: String(b.name || cur.name).trim().slice(0, 80) || PAY_DEFAULTS.name, min, max, updated: new Date().toISOString(),
    });
    return json({ ok: true, mode: payMode(keyId) });
  }
  // ---------- Quotations and invoices ----------
  if (action === "billing" && req.method === "GET") return json({ ...BILL_DEFAULTS, ...((await store.get("billing", { type: "json" })) || {}) });
  if (action === "billing" && req.method === "PUT") {
    const b = await req.json().catch(() => ({}));
    const out = {};
    for (const k of Object.keys(BILL_DEFAULTS)) out[k] = String(b[k] ?? "").trim().slice(0, k.endsWith("Terms") || k === "address" ? 1500 : 120);
    if (out.upi && !/^[\w.\-]{2,256}@[A-Za-z][\w.\-]{1,64}$/.test(out.upi)) return json({ error: "The UPI ID does not look right (for example: lrtechnology@okaxis)." }, 400);
    if (out.gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/i.test(out.gstin)) return json({ error: "The GSTIN should be 15 characters, for example 21ABCDE1234F1Z5." }, 400);
    out.gstin = out.gstin.toUpperCase();
    out.pan = out.pan.toUpperCase();
    await store.setJSON("billing", out);
    return json({ ok: true });
  }
  if (action === "docs") {
    const ds = docStore();
    if (req.method === "GET") return json({ items: (await listDocs()).filter((d) => !d.deleted) });
    const b = await req.json().catch(() => ({}));
    if (req.method === "POST") {
      const clean = cleanDoc(b.doc || {});
      const fy = fyOf(clean.date), code = clean.type === "invoice" ? "INV" : "QT", pre = `LRT/${code}/${fy}/`;
      const all = await listDocs();
      const max = Math.max(0, ...all.filter((d) => String(d.no || "").startsWith(pre)).map((d) => parseInt(String(d.no).slice(pre.length), 10) || 0));
      const id = crypto.randomBytes(15).toString("base64url");
      const now = new Date().toISOString();
      const doc = { id, no: pre + String(max + 1).padStart(4, "0"), ...clean, created: now, updated: now };
      await ds.setJSON(id, doc);
      return json({ doc });
    }
    const id = String(b.id || b.doc?.id || "");
    if (!/^[A-Za-z0-9_-]{16,40}$/.test(id)) return json({ error: "Invalid document." }, 400);
    const cur = await ds.get(id, { type: "json" });
    if (!cur || cur.deleted) return json({ error: "Document not found." }, 404);
    if (req.method === "PUT") {
      const clean = cleanDoc(b.doc || {}, cur.type);
      const doc = { ...cur, ...clean, id: cur.id, no: cur.no, type: cur.type, created: cur.created, updated: new Date().toISOString() };
      if (doc.type === "invoice" && doc.status === "Paid" && !doc.paidAt) doc.paidAt = doc.updated;
      if (doc.status !== "Paid") delete doc.paidAt;
      await ds.setJSON(id, doc);
      return json({ doc });
    }
    if (req.method === "DELETE") {
      await ds.delete(id);
      return json({ ok: true });
    }
  }

  if (action === "payments" && req.method === "GET") {
    const ps = payStore();
    const { blobs } = await ps.list();
    const items = (await Promise.all(blobs.slice(-1000).map((b) => ps.get(b.key, { type: "json" })))).filter(Boolean);
    items.sort((a, b) => String(b.created).localeCompare(String(a.created)));
    return json({ items: items.slice(0, 500) });
  }

  return json({ error: "Not found." }, 404);
};

// Internship candidates and job applicants.
async function handleApps(req) {
  const store = appsStore();
  const url = new URL(req.url);

  if (req.method === "GET") {
    const type = url.searchParams.get("type");
    if (!APP_FIELDS[type]) return json({ error: "Unknown list." }, 400);
    const { blobs } = await store.list({ prefix: type + "/" });
    const items = (await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" })))).filter(Boolean);
    items.sort((a, b) => (a.created < b.created ? 1 : -1));
    return json({ items });
  }

  const body = await req.json().catch(() => ({}));

  if (req.method === "POST") {
    const { type, data, status = "New", notes = "" } = body;
    if (!APP_FIELDS[type]) return json({ error: "Unknown list." }, 400);
    const clean = cleanApp(type, data);
    if (!clean.name) return json({ error: "Please enter the candidate's name." }, 400);
    const id = newAppId(type);
    const item = {
      id, type, created: new Date().toISOString(), source: "Added by admin",
      status: APP_STATUSES[type].includes(status) ? status : "New", notes: String(notes).slice(0, 5000), data: clean,
    };
    await store.setJSON(id, item);
    return json({ item });
  }

  const id = String(body.id || "");
  const m = id.match(/^([a-z]+)\/[a-z0-9-]+$/);
  if (!m || !APP_FIELDS[m[1]]) return json({ error: "Invalid record." }, 400);
  const item = await store.get(id, { type: "json" });
  if (!item) return json({ error: "This candidate no longer exists." }, 404);

  if (req.method === "PATCH") {
    if (body.status !== undefined) {
      if (!APP_STATUSES[item.type].includes(body.status)) return json({ error: "Invalid status." }, 400);
      item.status = body.status;
    }
    if (body.notes !== undefined) item.notes = String(body.notes).slice(0, 5000);
    if (body.data) item.data = cleanApp(item.type, body.data);
    item.updated = new Date().toISOString();
    await store.setJSON(id, item);
    return json({ item });
  }

  if (req.method === "DELETE") {
    await store.delete(id);
    return json({ ok: true });
  }

  return json({ error: "Not found." }, 404);
}
