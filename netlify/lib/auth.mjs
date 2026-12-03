// Shared helpers for the admin functions: storage, signed sessions, password hashing.
import { getStore } from "./gcs-blobs.mjs";
import crypto from "node:crypto";

export const siteStore = () => getStore({ name: "site", consistency: "strong" });
export const mediaStore = () => getStore({ name: "media" });

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET is not configured");
  return s;
}

const mac = (body) => crypto.createHmac("sha256", secret()).update(body).digest("base64url");

export function safeEqual(a, b) {
  const x = crypto.createHash("sha256").update(String(a)).digest();
  const y = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}

export function signSession(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return body + "." + mac(body);
}

export function readSession(token) {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  if (!safeEqual(sig, mac(body))) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString());
    return p.exp > Date.now() ? p : null;
  } catch {
    return null;
  }
}

export function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString("hex");
  return salt + ":" + crypto.scryptSync(pw, salt, 64).toString("hex");
}

export function checkPassword(pw, stored) {
  const [salt, hash] = String(stored).split(":");
  if (!salt || !hash) return false;
  const a = crypto.scryptSync(pw, salt, 64);
  const b = Buffer.from(hash, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ---------- Applications (internship candidates, job applicants) ----------
export const appsStore = () => getStore({ name: "apps", consistency: "strong" });

export const APP_FIELDS = {
  internship: ["name", "email", "phone", "college", "course", "domain", "resume", "intro"],
  job: ["name", "email", "phone", "pos", "resume", "msg"],
};

export const APP_STATUSES = {
  internship: ["New", "Shortlisted", "Interview", "Selected", "Ongoing", "Completed", "Rejected"],
  job: ["New", "Shortlisted", "Interview", "Offered", "Hired", "Rejected"],
};

export function cleanApp(type, data) {
  const out = {};
  for (const k of APP_FIELDS[type]) out[k] = String(data?.[k] ?? "").trim().slice(0, k === "intro" || k === "msg" ? 3000 : 300);
  return out;
}

export const newAppId = (type) => `${type}/${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}`;

// ---------- Online payments (Razorpay) ----------
export const payStore = () => getStore({ name: "payments", consistency: "strong" });

// The gateway secret is stored encrypted with a key derived from SESSION_SECRET.
const encKey = () => crypto.createHash("sha256").update("lrt-pay:" + secret()).digest();
export function sealSecret(plain) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", encKey(), iv);
  const data = Buffer.concat([c.update(String(plain), "utf8"), c.final()]);
  return [iv, c.getAuthTag(), data].map((b) => b.toString("base64url")).join(".");
}
export function openSecret(sealed) {
  try {
    const [iv, tag, data] = String(sealed || "").split(".").map((s) => Buffer.from(s, "base64url"));
    const d = crypto.createDecipheriv("aes-256-gcm", encKey(), iv);
    d.setAuthTag(tag);
    return Buffer.concat([d.update(data), d.final()]).toString("utf8");
  } catch {
    return "";
  }
}
export const PAY_DEFAULTS = { enabled: false, keyId: "", secret: "", name: "L R Technology Services Pvt. Ltd.", min: 1, max: 500000 };
export async function getPayConfig() {
  return { ...PAY_DEFAULTS, ...((await siteStore().get("payment", { type: "json" })) || {}) };
}
export const payMode = (keyId) => (/^rzp_live_/.test(keyId) ? "live" : /^rzp_test_/.test(keyId) ? "test" : "");
