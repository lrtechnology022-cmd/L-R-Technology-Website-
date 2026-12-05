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
  contact: ["name", "phone", "email", "service", "msg"],
};

export const APP_STATUSES = {
  internship: ["New", "Shortlisted", "Interview", "Selected", "Ongoing", "Completed", "Rejected"],
  job: ["New", "Shortlisted", "Interview", "Offered", "Hired", "Rejected"],
  contact: ["New", "Contacted", "Quotation sent", "Won", "Closed"],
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

// ---------- Quotations and invoices ----------
export const docStore = () => getStore({ name: "docs", consistency: "strong" });
export const DOC_STATUS = {
  quotation: ["Draft", "Sent", "Accepted", "Rejected", "Expired"],
  invoice: ["Unpaid", "Partially paid", "Paid", "Cancelled"],
};
export const BILL_DEFAULTS = {
  name: "L R Technology Services Pvt. Ltd.", address: "Bhadrak, Odisha", state: "Odisha", gstin: "", pan: "",
  phone: "+91 94394 98790", email: "", website: "", whatsapp: "919439498790",
  bankHolder: "", bankName: "", bankBranch: "", bankAcc: "", bankIfsc: "", upi: "",
  quoteTerms: "This quotation is valid until the date shown.\n50% advance on confirmation, balance on delivery.",
  invoiceTerms: "Payment due by the due date shown.\nPlease quote the invoice number with your payment.",
};
const cl = (v, n) => String(v ?? "").trim().slice(0, n);
const nm = (v, lo = 0, hi = 1e9) => { const x = Number(v); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, Math.round(x * 100) / 100)) : 0; };
const day = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || "")) ? String(v) : "");
// The admin's own price list ("My items") for quotations and invoices.
export function cleanPriceList(a) {
  return (Array.isArray(a) ? a : []).slice(0, 300).map((i) => ({
    n: cl(i?.n, 140), d: cl(i?.d, 600), hsn: cl(i?.hsn, 20), unit: cl(i?.unit, 12), rate: nm(i?.rate, 0, 1e9), gst: nm(i?.gst, 0, 28),
  })).filter((i) => i.n);
}
export function cleanDoc(d = {}, type) {
  const t = type || (d.type === "invoice" ? "invoice" : "quotation");
  const c = d.client || {};
  return {
    type: t,
    date: day(d.date) || new Date().toISOString().slice(0, 10),
    due: day(d.due),
    status: DOC_STATUS[t].includes(d.status) ? d.status : DOC_STATUS[t][0],
    client: { name: cl(c.name, 100), role: cl(c.role, 80), company: cl(c.company, 140), address: cl(c.address, 400), gstin: cl(c.gstin, 20).toUpperCase(), state: cl(c.state, 60), phone: cl(c.phone, 30), email: cl(c.email, 120) },
    items: (Array.isArray(d.items) ? d.items : []).slice(0, 100).map((i) => ({ d: cl(i?.d, 600), hsn: cl(i?.hsn, 20), qty: nm(i?.qty, 0, 1e7), unit: cl(i?.unit, 12), rate: nm(i?.rate, 0, 1e9), gst: nm(i?.gst, 0, 28) })).filter((i) => i.d || i.rate),
    taxMode: ["intra", "inter", "none"].includes(d.taxMode) ? d.taxMode : "intra",
    discount: nm(d.discount, 0, 1e9),
    notes: cl(d.notes, 2000), terms: cl(d.terms, 3000), fromQuote: cl(d.fromQuote, 40),
    total: nm(d.total, 0, 1e10),
  };
}
export function fyOf(date) {
  const [y, m] = String(date).split("-").map(Number);
  const s = m >= 4 ? y : y - 1;
  return String(s % 100).padStart(2, "0") + "-" + String((s + 1) % 100).padStart(2, "0");
}
export async function listDocs() {
  const s = docStore();
  const { blobs } = await s.list();
  const items = (await Promise.all(blobs.map((b) => s.get(b.key, { type: "json" })))).filter(Boolean);
  return items.sort((a, b) => String(b.created).localeCompare(String(a.created)));
}
