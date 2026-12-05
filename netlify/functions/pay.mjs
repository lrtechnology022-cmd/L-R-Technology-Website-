// Public: "Pay Now" on the website. Creates Razorpay orders and verifies completed payments.
import crypto from "node:crypto";
import { siteStore, payStore, docStore, json, getPayConfig, openSecret, payMode, safeEqual } from "../lib/auth.mjs";

export const config = { path: "/api/pay/*" };

const LIMIT = 10; // orders per IP per window
const WINDOW_MS = 10 * 60 * 1000;
const clip = (v, n) => String(v ?? "").trim().slice(0, n);

async function ready() {
  const c = await getPayConfig();
  const secret = openSecret(c.secret);
  return c.enabled && c.keyId && secret ? { ...c, secret } : null;
}

export default async (req, context) => {
  const action = new URL(req.url).pathname.split("/").pop();

  if (req.method === "GET" && action === "config") {
    const c = await ready();
    return json(c ? { enabled: true, keyId: c.keyId, name: c.name, min: c.min, max: c.max, mode: payMode(c.keyId) } : { enabled: false });
  }

  if (req.method === "POST" && action === "order") {
    const c = await ready();
    if (!c) return json({ error: "Online payment is not available right now. Please contact us." }, 503);
    const b = await req.json().catch(() => ({}));
    if (b.hp) return json({ error: "Invalid request." }, 400);
    const name = clip(b.name, 100), phone = clip(b.phone, 20), email = clip(b.email, 120), purpose = clip(b.purpose, 200);
    const docId = /^[A-Za-z0-9_-]{16,40}$/.test(String(b.docId || "")) ? String(b.docId) : "";
    const rupees = Math.round(Number(b.amount) * 100) / 100;
    if (name.length < 2) return json({ error: "Please enter your full name." }, 400);
    if (!/^[0-9+\-\s]{8,20}$/.test(phone)) return json({ error: "Please enter a valid mobile number." }, 400);
    if (email && !/^\S+@\S+\.\S+$/.test(email)) return json({ error: "Please enter a valid email address." }, 400);
    if (!purpose) return json({ error: "Please tell us what this payment is for." }, 400);
    if (!Number.isFinite(rupees) || rupees < c.min || rupees > c.max)
      return json({ error: `Please enter an amount between ₹${c.min.toLocaleString("en-IN")} and ₹${c.max.toLocaleString("en-IN")}.` }, 400);

    const site = siteStore();
    const ipKey = "ratelimit/pay-" + crypto.createHash("sha256").update(context.ip || "unknown").digest("hex").slice(0, 20);
    let rl = (await site.get(ipKey, { type: "json" })) || { n: 0, t: Date.now() };
    if (Date.now() - rl.t > WINDOW_MS) rl = { n: 0, t: Date.now() };
    if (rl.n >= LIMIT) return json({ error: "Too many attempts. Please try again in a few minutes." }, 429);
    rl.n += 1;
    await site.setJSON(ipKey, rl);

    const amount = Math.round(rupees * 100);
    const receipt = "LRT-" + Date.now().toString(36).toUpperCase();
    const r = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Basic " + Buffer.from(c.keyId + ":" + c.secret).toString("base64") },
      body: JSON.stringify({ amount, currency: "INR", receipt, notes: { name, phone, email, purpose: purpose.slice(0, 250) } }),
    }).catch(() => null);
    const o = r && (await r.json().catch(() => null));
    if (!r || !r.ok || !o?.id) {
      console.error("Razorpay order failed", r?.status, JSON.stringify(o?.error || o).slice(0, 300));
      return json({ error: "The payment gateway could not start this payment. Please try again or contact us." }, 502);
    }
    await payStore().setJSON(o.id, { id: o.id, receipt, created: new Date().toISOString(), amount, currency: "INR", name, phone, email, purpose, status: "Created", mode: payMode(c.keyId), ...(docId ? { docId } : {}) });
    return json({ orderId: o.id, amount, currency: "INR", keyId: c.keyId, name: c.name, receipt });
  }

  if (req.method === "POST" && action === "verify") {
    const c = await ready();
    if (!c) return json({ error: "Online payment is not available right now." }, 503);
    const { order_id, payment_id, signature } = await req.json().catch(() => ({}));
    const store = payStore();
    const rec = order_id && /^order_[A-Za-z0-9]+$/.test(order_id) ? await store.get(order_id, { type: "json" }) : null;
    if (!rec) return json({ error: "Payment not found." }, 404);
    const expected = crypto.createHmac("sha256", c.secret).update(order_id + "|" + payment_id).digest("hex");
    if (!payment_id || !signature || !safeEqual(expected, signature)) {
      rec.status = "Failed";
      rec.note = "Signature check failed";
      await store.setJSON(order_id, rec);
      return json({ error: "We could not confirm this payment. If money was deducted, please contact us with your payment reference." }, 400);
    }
    // Ask Razorpay for the payment details (method, captured or not).
    const p = await fetch("https://api.razorpay.com/v1/payments/" + encodeURIComponent(payment_id), {
      headers: { authorization: "Basic " + Buffer.from(c.keyId + ":" + c.secret).toString("base64") },
    }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    Object.assign(rec, { status: "Paid", paymentId: payment_id, paidAt: new Date().toISOString(), method: p?.method || "", gatewayStatus: p?.status || "" });
    await store.setJSON(order_id, rec);
    // Paying from an invoice link: mark that invoice Paid when the full amount was received.
    if (rec.docId) {
      const ds = docStore();
      const d = await ds.get(rec.docId, { type: "json" }).catch(() => null);
      if (d && d.type === "invoice" && d.status !== "Paid" && rec.amount >= Math.round((Number(d.total) || 0) * 100) && rec.mode !== "test") {
        Object.assign(d, { status: "Paid", paidAt: rec.paidAt, paymentRef: payment_id, updated: rec.paidAt });
        await ds.setJSON(d.id, d);
      }
    }
    return json({ ok: true, paymentId: payment_id, receipt: rec.receipt, amount: rec.amount, purpose: rec.purpose, paidAt: rec.paidAt });
  }

  if (req.method === "POST" && action === "failed") {
    const { order_id, reason } = await req.json().catch(() => ({}));
    if (order_id && /^order_[A-Za-z0-9]+$/.test(order_id)) {
      const store = payStore();
      const rec = await store.get(order_id, { type: "json" });
      if (rec && rec.status === "Created") { rec.status = "Failed"; rec.note = clip(reason, 200); await store.setJSON(order_id, rec); }
    }
    return json({ ok: true });
  }

  return json({ error: "Not found." }, 404);
};
