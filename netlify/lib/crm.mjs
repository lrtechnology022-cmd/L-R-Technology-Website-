// CRM: customers and leads, their activity timeline, and WhatsApp / SMS messaging.
import crypto from "node:crypto";
import { getStore } from "./gcs-blobs.mjs";
import { siteStore, sealSecret, openSecret } from "./auth.mjs";

export const crmStore = () => getStore({ name: "crm", consistency: "strong" });
export const CRM_STAGES = ["Lead", "Contacted", "Proposal", "Negotiation", "Won", "Lost"];
export const CRM_SOURCES = ["Website", "WhatsApp", "Phone call", "Walk-in", "Referral", "Social media", "Existing client", "Other"];
const ACT_KINDS = ["note", "call", "meeting", "wa-out", "wa-in", "sms-out", "stage", "enquiry", "system"];
const MAX_ACTS = 400;

const cl = (v, n) => String(v ?? "").trim().slice(0, n);
const day = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || "")) ? String(v) : "");

// Indian numbers become 91XXXXXXXXXX; other countries keep their code. Returns "" if it is not a phone number.
export function normPhone(p) {
  let d = String(p || "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  if (d.length === 10 && /^[6-9]/.test(d)) d = "91" + d;
  return d.length >= 11 && d.length <= 15 ? d : "";
}

export function cleanContact(c = {}) {
  return {
    name: cl(c.name, 100), company: cl(c.company, 140), phone: cl(c.phone, 30), email: cl(c.email, 120),
    city: cl(c.city, 80), address: cl(c.address, 400), gstin: cl(c.gstin, 20).toUpperCase(),
    stage: CRM_STAGES.includes(c.stage) ? c.stage : "Lead",
    source: cl(c.source, 40) || "Other", service: cl(c.service, 120),
    tags: (Array.isArray(c.tags) ? c.tags : String(c.tags || "").split(","))
      .map((t) => cl(t, 30)).filter(Boolean).slice(0, 12),
    value: Math.max(0, Math.min(1e10, Math.round(Number(c.value) || 0))),
    next: day(c.next), notes: cl(c.notes, 5000), optOut: !!c.optOut,
  };
}

export const newContactId = () => Date.now().toString(36) + "-" + crypto.randomBytes(4).toString("hex");
export const validContactId = (id) => /^[a-z0-9]+-[a-f0-9]{8}$/.test(String(id || ""));

export async function getContact(id) {
  if (!validContactId(id)) return null;
  return crmStore().get("c/" + id, { type: "json" });
}

export async function listContacts() {
  const s = crmStore();
  const { blobs } = await s.list({ prefix: "c/" });
  const items = (await Promise.all(blobs.map((b) => s.get(b.key, { type: "json" })))).filter(Boolean);
  return items.sort((a, b) => String(b.last || b.updated).localeCompare(String(a.last || a.updated)));
}

export async function findByPhone(phone) {
  const p = normPhone(phone);
  if (!p) return null;
  const id = await crmStore().get("p/" + p, { type: "text" }).catch(() => null);
  const c = id ? await getContact(id) : null;
  return c && normPhone(c.phone) === p ? c : null;
}

// Saves a contact and keeps the phone index (p/<number> -> id) in step.
export async function saveContact(c, prevPhone) {
  const s = crmStore();
  c.updated = new Date().toISOString();
  if (c.acts && c.acts.length > MAX_ACTS) c.acts = c.acts.slice(-MAX_ACTS);
  await s.setJSON("c/" + c.id, c);
  const now = normPhone(c.phone), old = normPhone(prevPhone);
  if (old && old !== now) {
    const owner = await s.get("p/" + old, { type: "text" }).catch(() => null);
    if (owner === c.id) await s.delete("p/" + old);
  }
  if (now) await s.set("p/" + now, c.id);
  return c;
}

export async function deleteContact(c) {
  const s = crmStore();
  await s.delete("c/" + c.id);
  const p = normPhone(c.phone);
  if (p) {
    const owner = await s.get("p/" + p, { type: "text" }).catch(() => null);
    if (owner === c.id) await s.delete("p/" + p);
  }
}

export function addAct(c, k, t, extra = {}) {
  const at = new Date().toISOString();
  c.acts = c.acts || [];
  c.acts.push({ at, k: ACT_KINDS.includes(k) ? k : "note", t: cl(t, 4000), ...extra });
  c.last = at;
  return c;
}

export function newContact(data, source) {
  const now = new Date().toISOString();
  return { id: newContactId(), ...cleanContact({ ...data, source: data.source || source }), created: now, updated: now, last: now, unread: 0, acts: [] };
}

// Adds a person to the CRM, or adds to their record if the phone number is already known.
export async function upsertLead(data, source, actKind, actText, unread) {
  let c = await findByPhone(data.phone);
  const prev = c?.phone;
  if (c) {
    for (const k of ["name", "company", "email", "service"]) if (!c[k] && data[k]) c[k] = cl(data[k], 140);
  } else {
    c = newContact(data, source);
  }
  if (actText) addAct(c, actKind || "enquiry", actText);
  if (unread) c.unread = (c.unread || 0) + 1;
  return saveContact(c, prev);
}

// ---------- Messaging settings (WhatsApp Cloud API + SMS). Secrets are stored encrypted. ----------
export const MSG_DEFAULTS = {
  wa: { enabled: false, phoneId: "", wabaId: "", token: "", appSecret: "", verifyToken: "", version: "v23.0", tplName: "", tplLang: "en" },
  sms: { enabled: false, provider: "fast2sms", key: "", route: "q", sender: "", templateId: "", url: "" },
};
export async function getMsgConfig() {
  const s = (await siteStore().get("messaging", { type: "json" })) || {};
  const cfg = { wa: { ...MSG_DEFAULTS.wa, ...(s.wa || {}) }, sms: { ...MSG_DEFAULTS.sms, ...(s.sms || {}) } };
  if (!cfg.wa.verifyToken) {
    cfg.wa.verifyToken = crypto.randomBytes(12).toString("hex");
    await siteStore().setJSON("messaging", cfg);
  }
  return cfg;
}
export const reveal = (sealed) => openSecret(sealed);
export const seal = (plain) => (plain ? sealSecret(plain) : "");

// Fill {name}, {company}, {first} placeholders for one contact.
export function personalise(text, c) {
  const first = String(c.name || "").trim().split(/\s+/)[0] || "";
  return String(text || "")
    .replace(/\{name\}/gi, c.name || "Customer")
    .replace(/\{first\}/gi, first || "Customer")
    .replace(/\{company\}/gi, c.company || c.name || "")
    .replace(/\{phone\}/gi, c.phone || "");
}

async function readJSON(r) {
  const t = await r.text();
  try { return JSON.parse(t); } catch { return { raw: t.slice(0, 300) }; }
}

// WhatsApp Cloud API (Meta). msg = { text } for a free-form reply (only within 24 h of the customer's
// last message) or { template, lang, vars:[...] } for an approved template.
export async function sendWhatsApp(cfg, to, msg) {
  const w = cfg.wa, token = reveal(w.token);
  if (!w.enabled || !w.phoneId || !token) return { ok: false, error: "WhatsApp is not connected. Add it in WhatsApp & SMS settings." };
  const num = normPhone(to);
  if (!num) return { ok: false, error: "Invalid mobile number." };
  const body = { messaging_product: "whatsapp", recipient_type: "individual", to: num };
  if (msg.template) {
    body.type = "template";
    body.template = { name: msg.template, language: { code: msg.lang || "en" } };
    const vars = (msg.vars || []).filter((v) => v !== "");
    if (vars.length) body.template.components = [{ type: "body", parameters: vars.map((v) => ({ type: "text", text: String(v).slice(0, 1000) })) }];
  } else {
    if (!msg.text) return { ok: false, error: "Message is empty." };
    body.type = "text";
    body.text = { body: String(msg.text).slice(0, 4096), preview_url: true };
  }
  const r = await fetch(`https://graph.facebook.com/${w.version || "v23.0"}/${encodeURIComponent(w.phoneId)}/messages`, {
    method: "POST", headers: { authorization: "Bearer " + token, "content-type": "application/json" }, body: JSON.stringify(body),
  }).catch(() => null);
  if (!r) return { ok: false, error: "Could not reach WhatsApp. Please try again." };
  const d = await readJSON(r);
  if (!r.ok) {
    const e = d.error || {}, code = e.code;
    let error = e.error_user_msg || e.message || "WhatsApp rejected the message (" + r.status + ").";
    if (code === 131047 || /re-engage|24 hours/i.test(error)) error = "More than 24 hours since this customer last messaged you. Send an approved template instead.";
    else if (code === 190) error = "The WhatsApp access token has expired or is wrong. Update it in WhatsApp & SMS settings.";
    else if (code === 132001) error = "Template not found. Check the template name and language in WhatsApp Manager.";
    return { ok: false, error };
  }
  return { ok: true, id: d.messages?.[0]?.id || "" };
}

// SMS. Fast2SMS (Quick or DLT route), MSG91 (Flow template) or any HTTP GET gateway.
// msg = { text, vars:[...] } — text for Quick / custom gateways, vars for DLT templates.
export async function sendSMS(cfg, to, msg) {
  const s = cfg.sms, num = normPhone(to);
  if (!s.enabled) return { ok: false, error: "SMS is not connected. Add it in WhatsApp & SMS settings." };
  if (!num) return { ok: false, error: "Invalid mobile number." };
  const vars = (msg.vars || []).map((v) => String(v));
  try {
    if (s.provider === "fast2sms") {
      const key = reveal(s.key);
      if (!key) return { ok: false, error: "Add your Fast2SMS API key in settings." };
      if (!num.startsWith("91")) return { ok: false, error: "Fast2SMS sends to Indian numbers only." };
      const body = s.route === "dlt"
        ? { route: "dlt", sender_id: s.sender, message: s.templateId, variables_values: vars.join("|"), flash: 0, numbers: num.slice(2) }
        : { route: "q", message: String(msg.text || "").slice(0, 1000), flash: 0, numbers: num.slice(2) };
      if (s.route !== "dlt" && !body.message) return { ok: false, error: "Message is empty." };
      const r = await fetch("https://www.fast2sms.com/dev/bulkV2", { method: "POST", headers: { authorization: key, "content-type": "application/json" }, body: JSON.stringify(body) });
      const d = await readJSON(r);
      if (!r.ok || d.return === false) return { ok: false, error: "Fast2SMS: " + (Array.isArray(d.message) ? d.message.join(" ") : d.message || r.status) };
      return { ok: true, id: d.request_id || "" };
    }
    if (s.provider === "msg91") {
      const key = reveal(s.key);
      if (!key || !s.templateId) return { ok: false, error: "Add your MSG91 auth key and Flow template ID in settings." };
      const rec = { mobiles: num };
      vars.forEach((v, i) => (rec["var" + (i + 1)] = v));
      const r = await fetch("https://control.msg91.com/api/v5/flow", {
        method: "POST", headers: { authkey: key, accept: "application/json", "content-type": "application/json" },
        body: JSON.stringify({ template_id: s.templateId, short_url: "0", recipients: [rec] }),
      });
      const d = await readJSON(r);
      if (!r.ok || d.type === "error") return { ok: false, error: "MSG91: " + (d.message || r.status) };
      return { ok: true, id: d.message || "" };
    }
    if (s.provider === "custom") {
      const tpl = reveal(s.url);
      if (!/^https:\/\//i.test(tpl)) return { ok: false, error: "Add your SMS gateway URL in settings." };
      const text = String(msg.text || "");
      if (!text) return { ok: false, error: "Message is empty." };
      const url = tpl.replace(/\{phone\}/g, num).replace(/\{phone10\}/g, num.slice(-10)).replace(/\{message\}/g, encodeURIComponent(text))
        .replace(/\{sender\}/g, encodeURIComponent(s.sender || "")).replace(/\{template\}/g, encodeURIComponent(s.templateId || ""));
      const r = await fetch(url);
      const d = await r.text();
      if (!r.ok || /\b(error|fail|invalid)\b/i.test(d.slice(0, 200))) return { ok: false, error: "Gateway: " + (d.slice(0, 160) || r.status) };
      return { ok: true, id: d.slice(0, 60) };
    }
  } catch {
    return { ok: false, error: "Could not reach the SMS provider. Please try again." };
  }
  return { ok: false, error: "Choose an SMS provider in settings." };
}
