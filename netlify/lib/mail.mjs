// Email: SMTP settings (password stored encrypted) and the quotation / invoice email.
import nodemailer from "nodemailer";
import { siteStore, sealSecret, openSecret, BILL_DEFAULTS, getPayConfig } from "./auth.mjs";

export const MAIL_DEFAULTS = { enabled: false, autoSend: true, host: "smtp.gmail.com", port: 465, user: "", pass: "", fromName: "L R Technology", bcc: "" };
export async function getMailConfig() {
  return { ...MAIL_DEFAULTS, ...((await siteStore().get("mail", { type: "json" })) || {}) };
}
export const sealPass = (p) => (p ? sealSecret(p) : "");

function transport(cfg) {
  const port = Number(cfg.port) || 465;
  return nodemailer.createTransport({
    host: cfg.host, port, secure: port === 465, auth: { user: cfg.user, pass: openSecret(cfg.pass) },
    connectionTimeout: 15000, greetingTimeout: 15000, socketTimeout: 20000,
  });
}

export async function verifyMail(cfg) {
  await transport(cfg).verify();
}

const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
const money = (n) => { const v = Math.round((Number(n) || 0) * 100) / 100; return "₹" + v.toLocaleString("en-IN", { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 }); };
const longDate = (v) => {
  const m = String(v || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return v || "";
  const M = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return +m[3] + " " + M[+m[2] - 1] + " " + m[1];
};

export async function sendMail(cfg, { to, subject, html, text, replyTo }) {
  if (!cfg.enabled || !cfg.user || !cfg.pass) throw new Error("Email is not set up. Add your email account in Billing settings → Email.");
  const info = await transport(cfg).sendMail({
    from: { name: cfg.fromName || "L R Technology", address: cfg.user }, to, bcc: cfg.bcc || undefined, replyTo: replyTo || undefined, subject, html, text,
  });
  return info.messageId || "";
}

// Builds and sends the email for one quotation or invoice.
export async function sendDocMail(cfg, doc, origin) {
  const to = String(doc.client?.email || "").trim();
  if (!/^\S+@\S+\.\S+$/.test(to)) throw new Error("This client has no valid email address.");
  const co = { ...BILL_DEFAULTS, ...((await siteStore().get("billing", { type: "json" })) || {}) };
  const isInv = doc.type === "invoice", label = isInv ? "Invoice" : "Quotation";
  const link = `${origin}/doc?id=${doc.id}`;
  const unpaid = isInv && !["Paid", "Cancelled"].includes(doc.status) && doc.total > 0;
  const pay = unpaid ? await getPayConfig() : null;
  const payLink = unpaid && pay?.enabled ? `${origin}/?amount=${doc.total}&for=${encodeURIComponent("Invoice " + doc.no)}&doc=${encodeURIComponent(doc.id)}#pay` : "";
  const who = doc.client.name || doc.client.company || "Sir/Madam";
  const rows = [
    [label + " no.", doc.no], ["Date", longDate(doc.date)],
    doc.due ? [isInv ? "Due date" : "Valid until", longDate(doc.due)] : null,
    ["Amount", money(doc.total)],
  ].filter(Boolean);
  const btn = (href, t, bg) => `<a href="${esc(href)}" style="display:inline-block;margin:6px 8px 6px 0;padding:12px 22px;border-radius:999px;background:${bg};color:#fff;font-weight:700;text-decoration:none">${t}</a>`;
  const html = `<div style="background:#eef2f9;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#0b1a3a">
<div style="max-width:560px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #dfe5f0">
<div style="height:6px;background:linear-gradient(90deg,#2563eb,#06b6d4,#16a34a)"></div>
<div style="padding:26px 28px">
<div style="font-size:18px;font-weight:800">${esc(co.name)}</div><div style="font-size:12px;color:#55627f;margin-top:2px">${esc([co.phone, co.email, co.website].filter(Boolean).join(" · "))}</div>
<p style="margin:22px 0 10px">Dear ${esc(who)},</p>
<p style="margin:0 0 16px;line-height:1.6">${isInv ? `Thank you for your business. Please find your invoice <b>${esc(doc.no)}</b> below.` : `Thank you for your interest. Please find our quotation <b>${esc(doc.no)}</b> below.`}</p>
<table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:18px">${rows.map(([k, v]) => `<tr><td style="padding:8px 0;color:#55627f;border-bottom:1px solid #eef2f9">${esc(k)}</td><td style="padding:8px 0;text-align:right;font-weight:700;border-bottom:1px solid #eef2f9">${esc(v)}</td></tr>`).join("")}</table>
${btn(link, `View &amp; download ${label.toLowerCase()}`, "#2563eb")}${payLink ? btn(payLink, `Pay ${esc(money(doc.total))} online`, "#16a34a") : ""}
${unpaid && co.upi ? `<p style="font-size:13px;color:#55627f;margin:14px 0 0">You can also pay by UPI to <b>${esc(co.upi)}</b> or scan the QR code on the invoice.</p>` : ""}
${doc.notes ? `<p style="font-size:13px;color:#33415c;margin:16px 0 0;white-space:pre-wrap">${esc(doc.notes)}</p>` : ""}
<p style="margin:22px 0 0;line-height:1.6">If you have any questions, just reply to this email${co.phone ? ` or call us on ${esc(co.phone)}` : ""}.</p>
<p style="margin:14px 0 0">Regards,<br><b>${esc(co.name)}</b></p>
</div></div>
<p style="text-align:center;font-size:11px;color:#8a95ad;margin:14px 0 0">Open the online copy: ${esc(link)}</p></div>`;
  const text = `Dear ${who},\n\n${label} ${doc.no} for ${money(doc.total)}.\nView and download: ${link}${payLink ? `\nPay online: ${payLink}` : ""}\n\nRegards,\n${co.name}`;
  return sendMail(cfg, { to, subject: `${label} ${doc.no} from ${co.name}`, html, text, replyTo: co.email || undefined });
}
