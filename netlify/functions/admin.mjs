// Super admin API: login, session check, save content, upload images, change password.
import crypto from "node:crypto";
import {
  siteStore, mediaStore, appsStore, json, safeEqual, signSession, readSession, hashPassword, checkPassword,
  APP_FIELDS, APP_STATUSES, cleanApp, newAppId, payStore, getPayConfig, sealSecret, openSecret, payMode, PAY_DEFAULTS,
  docStore, cleanDoc, fyOf, listDocs, BILL_DEFAULTS, cleanPriceList,
} from "../lib/auth.mjs";
import { getMailConfig, sealPass, verifyMail, sendMail, sendDocMail, MAIL_DEFAULTS } from "../lib/mail.mjs";
import {
  CRM_STAGES, cleanContact, newContact, getContact, listContacts, findByPhone, saveContact, deleteContact, addAct,
  upsertLead, normPhone, getMsgConfig, seal, reveal, personalise, sendWhatsApp, sendSMS, graphGet, syncMetaLeads,
} from "../lib/crm.mjs";

export const config = { path: "/api/admin/*" };

const KEYS = ["team", "vac", "certs", "logos", "products", "clients", "impact", "offices"];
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
    if (key === "certs") value = items.map((c) => ({ ...c, em: String(c?.em || "").trim().slice(0, 120) }));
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
    out.items = cleanPriceList(b.items);
    await store.setJSON("billing", out);
    return json({ ok: true });
  }
  if (action === "docs") {
    const ds = docStore();
    if (req.method === "GET") return json({ items: (await listDocs()).filter((d) => !d.deleted) });
    const b = await req.json().catch(() => ({}));
    if (req.method === "POST" && !b.action) {
      const clean = cleanDoc(b.doc || {});
      const fy = fyOf(clean.date), code = clean.type === "invoice" ? "INV" : "QT", pre = `LRT/${code}/${fy}/`;
      const all = await listDocs();
      const max = Math.max(0, ...all.filter((d) => String(d.no || "").startsWith(pre)).map((d) => parseInt(String(d.no).slice(pre.length), 10) || 0));
      const id = crypto.randomBytes(15).toString("base64url");
      const now = new Date().toISOString();
      const doc = { id, no: pre + String(max + 1).padStart(4, "0"), ...clean, created: now, updated: now };
      await ds.setJSON(id, doc);
      let mail = null;
      const mc = await getMailConfig();
      if (mc.enabled && b.sendMail && doc.client.email) {
        try { await sendDocMail(mc, doc, new URL(req.url).origin); doc.mailedAt = new Date().toISOString(); doc.mailedTo = doc.client.email; await ds.setJSON(id, doc); mail = { ok: true, to: doc.client.email }; }
        catch (e) { mail = { ok: false, error: mailError(e) }; }
      }
      return json({ doc, mail });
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
    if (req.method === "POST" && b.action === "mail") {
      const mc = await getMailConfig();
      try { await sendDocMail(mc, cur, new URL(req.url).origin); } catch (e) { return json({ error: mailError(e) }, 400); }
      cur.mailedAt = new Date().toISOString(); cur.mailedTo = cur.client.email;
      await ds.setJSON(id, cur);
      return json({ doc: cur });
    }
    if (req.method === "DELETE") {
      await ds.delete(id);
      return json({ ok: true });
    }
  }

  if (action === "mail" && req.method === "GET") {
    const c = await getMailConfig();
    return json({ enabled: c.enabled, autoSend: c.autoSend, autoCert: c.autoCert !== false, host: c.host, port: c.port, user: c.user, hasPass: !!c.pass, fromName: c.fromName, bcc: c.bcc });
  }
  if (action === "mail" && req.method === "PUT") {
    const b = await req.json().catch(() => ({}));
    const cur = await getMailConfig();
    const c = {
      ...cur, enabled: !!b.enabled, autoSend: !!b.autoSend, autoCert: !!b.autoCert,
      host: String(b.host || "").trim().slice(0, 100), port: Number(b.port) || 465, user: String(b.user || "").trim().slice(0, 120),
      fromName: String(b.fromName || "").trim().slice(0, 80) || MAIL_DEFAULTS.fromName, bcc: String(b.bcc || "").trim().slice(0, 120),
    };
    if (b.pass) c.pass = sealPass(String(b.pass).replace(/\s+/g, ""));
    if (c.user && !/^\S+@\S+\.\S+$/.test(c.user)) return json({ error: "Enter the full email address, for example yourname@gmail.com." }, 400);
    if (c.bcc && !/^\S+@\S+\.\S+$/.test(c.bcc)) return json({ error: "The copy-to address does not look right." }, 400);
    if (c.enabled) {
      if (!c.host || !c.user || !c.pass) return json({ error: "Add the mail server, email address and password before turning email on." }, 400);
      try { await verifyMail(c); } catch (e) { return json({ error: mailError(e) }, 400); }
    }
    await siteStore().setJSON("mail", c);
    return json({ ok: true });
  }
  if (action === "cert-mail" && req.method === "GET") return json({ sent: (await store.get("certmail", { type: "json" })) || {} });
  if (action === "cert-mail" && req.method === "POST") {
    const b = await req.json().catch(() => ({}));
    const no = String(b.no || "").trim().toUpperCase();
    const content = (await store.get("content", { type: "json" })) || {};
    const c = (content.certs || []).find((x) => String(x.no || "").trim().toUpperCase() === no);
    if (!c) return json({ error: "Save the certificate first." }, 400);
    try { await mailCert(c, new URL(req.url).origin); } catch (e) { return json({ error: mailError(e) }, 400); }
    return json({ ok: true, to: c.em });
  }
  if (action === "mail-test" && req.method === "POST") {
    const b = await req.json().catch(() => ({}));
    const to = String(b.to || "").trim();
    if (!/^\S+@\S+\.\S+$/.test(to)) return json({ error: "Enter an email address for the test." }, 400);
    try { await sendMail(await getMailConfig(), { to, subject: "Test email from L R Technology admin", html: "<p>Email is working. Quotations, invoices and certificates can now be emailed to customers.</p>", text: "Email is working." }); }
    catch (e) { return json({ error: mailError(e) }, 400); }
    return json({ ok: true });
  }

  if (action.startsWith("crm") || action.startsWith("messaging") || action === "meta-sync") return handleCrm(req, action);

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

// ---------- CRM: customers and leads, WhatsApp and SMS ----------
async function handleCrm(req, action) {
  const b = req.method === "GET" ? {} : await req.json().catch(() => ({}));

  if (action === "crm" && req.method === "GET") return json({ items: await listContacts(), stages: CRM_STAGES });
  if (action === "crm-one" && req.method === "GET") {
    const c = await getContact(new URL(req.url).searchParams.get("id"));
    return c ? json({ item: c }) : json({ error: "Contact not found." }, 404);
  }

  if (action === "crm" && req.method === "POST") {
    const data = cleanContact(b.contact || {});
    if (!data.name) return json({ error: "Please enter a name." }, 400);
    if (data.phone && !normPhone(data.phone)) return json({ error: "The mobile number does not look right." }, 400);
    const dup = data.phone ? await findByPhone(data.phone) : null;
    if (dup) return json({ error: `${dup.name} already has this number.`, id: dup.id }, 409);
    const c = newContact(data, "Other");
    addAct(c, "system", "Added to CRM" + (data.source ? " · source: " + data.source : ""));
    return json({ item: await saveContact(c) });
  }

  if (action === "crm-import" && req.method === "POST") {
    // Bring website enquiries and quotation / invoice clients into the CRM (matched by mobile number).
    const apps = appsStore();
    const { blobs } = await apps.list({ prefix: "contact/" });
    const enq = (await Promise.all(blobs.map((x) => apps.get(x.key, { type: "json" })))).filter(Boolean);
    const docs = (await listDocs()).filter((d) => !d.deleted);
    const seen = new Set();
    let added = 0, linked = 0;
    const take = async (data, source, text) => {
      const p = normPhone(data.phone);
      if (!p || seen.has(p)) return;
      seen.add(p);
      const had = await findByPhone(p);
      if (had) { linked++; return; }
      await upsertLead(data, source, "system", text);
      added++;
    };
    for (const e of enq) await take({ ...e.data, source: "Website" }, "Website", "Imported from contact enquiry: " + (e.data.service || e.data.msg || "").slice(0, 200));
    for (const d of docs) {
      const c = d.client || {};
      await take({ name: c.name || c.company, company: c.company, phone: c.phone, email: c.email, address: c.address, gstin: c.gstin, stage: d.type === "invoice" || d.status === "Accepted" ? "Won" : "Proposal", source: "Existing client" }, "Existing client", `Imported from ${d.type} ${d.no}`);
    }
    return json({ added, existing: linked });
  }

  if (action === "crm-send" && req.method === "POST") {
    const channel = b.channel === "sms" ? "sms" : "wa";
    const ids = (Array.isArray(b.ids) ? b.ids : []).slice(0, 300);
    if (!ids.length) return json({ error: "Choose at least one contact." }, 400);
    const cfg = await getMsgConfig();
    const results = [];
    const one = async (id) => {
      const c = await getContact(id);
      if (!c) return results.push({ id, ok: false, error: "Contact not found." });
      if (c.optOut) return results.push({ id, name: c.name, ok: false, error: "Opted out of messages." });
      const vars = (Array.isArray(b.vars) ? b.vars : []).slice(0, 10).map((v) => personalise(v, c));
      const text = personalise(b.text, c);
      const r = channel === "wa"
        ? await sendWhatsApp(cfg, c.phone, b.template ? { template: String(b.template).trim(), lang: b.lang || cfg.wa.tplLang, vars } : { text })
        : await sendSMS(cfg, c.phone, { text, vars });
      results.push({ id, name: c.name, ...r });
      const label = channel === "wa" ? (b.template ? `Template “${b.template}”${vars.length ? ": " + vars.join(" | ") : ""}` : text) : text || vars.join(" | ");
      addAct(c, channel === "wa" ? "wa-out" : "sms-out", label, { st: r.ok ? "sent" : "failed", mid: r.id || undefined, err: r.ok ? undefined : r.error });
      await saveContact(c, c.phone);
    };
    for (let i = 0; i < ids.length; i += 5) await Promise.all(ids.slice(i, i + 5).map((id) => one(String(id))));
    return json({ sent: results.filter((r) => r.ok).length, failed: results.filter((r) => !r.ok).length, results });
  }

  if (action === "messaging" && req.method === "GET") {
    const c = await getMsgConfig(), w = c.wa, s = c.sms, m = c.meta;
    return json({
      wa: { enabled: w.enabled, phoneId: w.phoneId, wabaId: w.wabaId, version: w.version, tplName: w.tplName, tplLang: w.tplLang, verifyToken: w.verifyToken, hasToken: !!w.token, hasAppSecret: !!w.appSecret, display: w.display || "", autoReply: w.autoReply || "" },
      meta: { enabled: m.enabled, pageId: m.pageId, pageName: m.pageName, hasPageToken: !!m.pageToken, hasAppSecret: !!m.appSecret, waTpl: m.waTpl, waTplVar: m.waTplVar, subscribed: !!m.subscribed, lastSync: m.lastSync || "" },
      sms: { enabled: s.enabled, provider: s.provider, route: s.route, sender: s.sender, templateId: s.templateId, hasKey: !!s.key, hasUrl: !!s.url },
    });
  }

  if (action === "messaging" && req.method === "PUT") {
    const cur = await getMsgConfig(), wi = b.wa || {}, si = b.sms || {}, mi = b.meta || {};
    const w = { ...cur.wa }, s = { ...cur.sms }, m = { ...cur.meta };
    if (b.meta) {
      m.pageId = String(mi.pageId ?? m.pageId).trim();
      if (m.pageId && !/^\d{5,25}$/.test(m.pageId)) return json({ error: "The Facebook Page ID should be digits only (Page → About → Page transparency, or Meta Business Suite → Settings)." }, 400);
      m.waTpl = String(mi.waTpl ?? m.waTpl).trim().slice(0, 512);
      m.waTplVar = mi.waTplVar !== false;
      const ptok = String(mi.pageToken || "").trim(), apps = String(mi.appSecret || "").trim();
      if (ptok) m.pageToken = seal(ptok);
      if (apps) {
        if (!/^[a-f0-9]{32}$/i.test(apps)) return json({ error: "The App secret should be 32 letters and numbers (Meta app → App settings → Basic)." }, 400);
        m.appSecret = seal(apps);
      }
      m.enabled = !!mi.enabled;
      if (m.enabled && (!m.pageId || !m.pageToken)) return json({ error: "Add the Facebook Page ID and Page access token before turning lead ads on." }, 400);
      if (m.enabled && !m.appSecret && !w.appSecret) return json({ error: "Add the App secret of your Meta app, so we can check that leads really come from Facebook." }, 400);
      if (m.enabled && (ptok || m.pageId !== cur.meta.pageId || !m.subscribed)) {
        const cfg = { ...cur, meta: m };
        try {
          const pg = await graphGet(cfg, encodeURIComponent(m.pageId) + "?fields=name", reveal(m.pageToken));
          m.pageName = pg.name || "";
        } catch (e) { return json({ error: "Facebook rejected these details: " + e.message }, 400); }
        // Ask Facebook to send this Page's lead-form submissions to our app's webhook.
        const r = await fetch(`https://graph.facebook.com/${w.version || "v23.0"}/${encodeURIComponent(m.pageId)}/subscribed_apps?subscribed_fields=leadgen&access_token=${encodeURIComponent(reveal(m.pageToken))}`, { method: "POST" }).catch(() => null);
        const d = r ? await r.json().catch(() => ({})) : {};
        m.subscribed = !!(r && r.ok && d.success);
        m.subError = m.subscribed ? "" : d.error?.message || "Could not subscribe the Page to lead events.";
      }
    }
    if (b.wa && "autoReply" in wi) w.autoReply = String(wi.autoReply || "").trim().slice(0, 1000);
    if (b.wa) {
    w.phoneId = String(wi.phoneId ?? w.phoneId).trim();
    w.wabaId = String(wi.wabaId ?? w.wabaId).trim();
    w.version = /^v\d{2}\.0$/.test(String(wi.version || "")) ? wi.version : w.version;
    w.tplName = String(wi.tplName ?? w.tplName).trim().slice(0, 512);
    w.tplLang = String(wi.tplLang ?? w.tplLang).trim().slice(0, 10) || "en";
    if (w.phoneId && !/^\d{6,25}$/.test(w.phoneId)) return json({ error: "The Phone number ID is the long number from WhatsApp → API Setup (digits only), not your mobile number." }, 400);
    if (w.wabaId && !/^\d{6,25}$/.test(w.wabaId)) return json({ error: "The WhatsApp Business Account ID should be digits only." }, 400);
    const tok = String(wi.token || "").trim(), apps = String(wi.appSecret || "").trim();
    if (tok) w.token = seal(tok);
    if (apps) {
      if (!/^[a-f0-9]{32}$/i.test(apps)) return json({ error: "The App secret should be 32 letters and numbers (Meta app → App settings → Basic)." }, 400);
      w.appSecret = seal(apps);
    }
    w.enabled = !!wi.enabled;
    if (w.enabled && (!w.phoneId || !w.token)) return json({ error: "Add the Phone number ID and access token before turning WhatsApp on." }, 400);
    if (w.phoneId && w.token && (tok || w.phoneId !== cur.wa.phoneId)) {
      const r = await fetch(`https://graph.facebook.com/${w.version}/${w.phoneId}?fields=display_phone_number,verified_name`, { headers: { authorization: "Bearer " + reveal(w.token) } }).catch(() => null);
      if (!r) return json({ error: "Could not reach WhatsApp to check the details. Please try again." }, 502);
      const d = await r.json().catch(() => ({}));
      if (!r.ok) return json({ error: "WhatsApp rejected these details: " + (d.error?.message || r.status) }, 400);
      w.display = [d.verified_name, d.display_phone_number].filter(Boolean).join(" · ");
    }
    }
    if (b.sms) {

    s.provider = ["fast2sms", "msg91", "custom"].includes(si.provider) ? si.provider : s.provider;
    s.route = si.route === "dlt" ? "dlt" : "q";
    s.sender = String(si.sender ?? s.sender).trim().slice(0, 11);
    s.templateId = String(si.templateId ?? s.templateId).trim().slice(0, 60);
    const key = String(si.key || "").trim(), url = String(si.url || "").trim();
    if (key) s.key = seal(key);
    if (url) {
      if (!/^https:\/\/[^\s]+$/i.test(url) || !url.includes("{phone") || !url.includes("{message}")) return json({ error: "The gateway URL must start with https:// and contain {phone} (or {phone10}) and {message}." }, 400);
      s.url = seal(url);
    }
    s.enabled = !!si.enabled;
    if (s.enabled) {
      if (s.provider === "custom" && !s.url) return json({ error: "Add the gateway URL before turning SMS on." }, 400);
      if (s.provider !== "custom" && !s.key) return json({ error: "Add the API key before turning SMS on." }, 400);
      if (s.provider === "msg91" && !s.templateId) return json({ error: "MSG91 needs a Flow template ID." }, 400);
      if (s.provider === "fast2sms" && s.route === "dlt" && (!s.sender || !s.templateId)) return json({ error: "The DLT route needs your Sender ID and the DLT message ID." }, 400);
    }
    }
    await siteStore().setJSON("messaging", { wa: w, sms: s, meta: m, updated: new Date().toISOString() });
    return json({ ok: true, display: w.display || "", pageName: m.pageName || "", subscribed: !!m.subscribed, subError: b.meta && m.enabled ? m.subError || "" : "" });
  }

  if (action === "meta-sync" && req.method === "POST") {
    const cfg = await getMsgConfig();
    if (!cfg.meta.pageToken) return json({ error: "Connect your Facebook Page first (Leads from ads settings)." }, 400);
    try {
      const r = await syncMetaLeads(cfg);
      await siteStore().setJSON("messaging", { ...cfg, meta: { ...cfg.meta, lastSync: new Date().toISOString() } });
      return json(r);
    } catch (e) { return json({ error: e.message }, 400); }
  }

  if (action === "messaging-test" && req.method === "POST") {
    const cfg = await getMsgConfig(), to = String(b.phone || "");
    if (!normPhone(to)) return json({ error: "Enter a valid mobile number for the test." }, 400);
    const r = b.channel === "sms"
      ? await sendSMS(cfg, to, { text: b.text || "Test message from L R Technology CRM.", vars: Array.isArray(b.vars) ? b.vars : [] })
      : await sendWhatsApp(cfg, to, b.template ? { template: b.template, lang: b.lang || cfg.wa.tplLang, vars: Array.isArray(b.vars) ? b.vars : [] } : { template: "hello_world", lang: "en_US" });
    return r.ok ? json({ ok: true, id: r.id }) : json({ error: r.error }, 400);
  }

  // Everything below works on one contact.
  const c = await getContact(String(b.id || ""));
  if (!c) return json({ error: "Contact not found." }, 404);
  const prevPhone = c.phone;

  if (action === "crm" && req.method === "PUT") {
    const data = cleanContact({ ...c, ...(b.contact || {}) });
    if (!data.name) return json({ error: "Please enter a name." }, 400);
    if (data.phone && !normPhone(data.phone)) return json({ error: "The mobile number does not look right." }, 400);
    if (normPhone(data.phone) && normPhone(data.phone) !== normPhone(prevPhone)) {
      const dup = await findByPhone(data.phone);
      if (dup && dup.id !== c.id) return json({ error: `${dup.name} already has this number.` }, 409);
    }
    if (data.stage !== c.stage) addAct(c, "stage", `Stage: ${c.stage} → ${data.stage}`);
    if (data.next && data.next !== c.next) addAct(c, "system", "Follow-up set for " + data.next);
    Object.assign(c, data);
    return json({ item: await saveContact(c, prevPhone) });
  }
  if (action === "crm" && req.method === "DELETE") {
    await deleteContact(c);
    return json({ ok: true });
  }
  if (action === "crm-act" && req.method === "POST") {
    const k = ["note", "call", "meeting"].includes(b.k) ? b.k : "note";
    const t = String(b.t || "").trim();
    if (!t) return json({ error: "Write something first." }, 400);
    addAct(c, k, t);
    if (b.done) c.next = "";
    return json({ item: await saveContact(c, prevPhone) });
  }
  if (action === "crm-read" && req.method === "POST") {
    if (!c.unread) return json({ item: c });
    c.unread = 0;
    return json({ item: await saveContact(c, prevPhone) });
  }
  return json({ error: "Not found." }, 404);
}

function mailError(e) {
  const m = String(e?.message || e || "");
  if (/Invalid login|535|Username and Password not accepted|authentication failed|AUTH/i.test(m)) return "The mail server rejected the email address or password. For Gmail, use an App Password (Google Account → Security → App passwords), not your normal password.";
  if (/ENOTFOUND|ECONNREFUSED|ETIMEDOUT|timeout|ESOCKET/i.test(m)) return "Could not connect to the mail server. Check the server name and port.";
  return m.slice(0, 200) || "Could not send the email.";
}

// Email one saved certificate to its holder (after the admin previews it).
async function mailCert(c, origin) {
  const mc = await getMailConfig();
  const store = siteStore();
  {
    const no = String(c.no || "").trim().toUpperCase();
    if (c.status !== "Valid") throw new Error("Only valid certificates can be sent.");
    if (!/^\S+@\S+\.\S+$/.test(c.em || "")) throw new Error("Add the candidate's email address first.");
    const wx = c.domain === "Work Experience", kind = wx ? "work experience certificate" : "internship certificate";
    const view = origin + "/certificate?no=" + encodeURIComponent(c.no), verify = origin + "/?cert=" + encodeURIComponent(c.no) + "#verify";
    const e = (t) => String(t ?? "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
    const html = `<div style="background:#eef2f9;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#0b1a3a"><div style="max-width:560px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #dfe5f0"><div style="height:6px;background:linear-gradient(90deg,#2563eb,#06b6d4,#b8892d)"></div><div style="padding:26px 28px">
<div style="font-size:18px;font-weight:800">L R Technology Services Pvt. Ltd.</div>
<p style="margin:22px 0 10px">Dear ${e(c.name)},</p>
<p style="line-height:1.6;margin:0 0 16px">${wx ? "Thank you for your contribution to our team." : "Congratulations on completing your internship" + (c.domain ? " in <b>" + e(c.domain) + "</b>" : "") + "!"} Your ${kind} has been issued.</p>
<p style="margin:0 0 18px;font-size:14px;color:#55627f">Certificate number: <b style="color:#0b1a3a">${e(c.no)}</b></p>
<a href="${e(view)}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 22px;border-radius:999px;background:#2563eb;color:#fff;font-weight:700;text-decoration:none">View &amp; download certificate</a><a href="${e(verify)}" style="display:inline-block;margin:0 0 8px;padding:12px 22px;border-radius:999px;background:#0a1a3b;color:#fff;font-weight:700;text-decoration:none">Verify online</a>
<p style="line-height:1.6;margin:18px 0 0">Anyone can check this certificate by scanning its QR code or entering the number on our website.</p>
<p style="margin:16px 0 0">Best wishes,<br><b>L R Technology Services Pvt. Ltd.</b></p></div></div></div>`;
    {
      await sendMail(mc, { to: c.em, subject: `Your ${kind} ${c.no} – L R Technology`, html, text: `Dear ${c.name},\n\nYour ${kind} ${c.no} has been issued.\nView and download: ${view}\nVerify: ${verify}\n\nL R Technology Services Pvt. Ltd.` });
      const sent = (await store.get("certmail", { type: "json" })) || {};
      sent[no] = new Date().toISOString();
      await store.setJSON("certmail", sent);
    }
  }
}
