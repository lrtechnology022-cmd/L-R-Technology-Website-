// Public: WhatsApp Cloud API webhook. Meta calls it to verify the URL (GET) and to deliver
// incoming messages and delivery receipts (POST, signed with the app secret).
import crypto from "node:crypto";
import { safeEqual } from "../lib/auth.mjs";
import { getMsgConfig, reveal, findByPhone, newContact, saveContact, addAct } from "../lib/crm.mjs";

export const config = { path: "/api/wa-webhook" };

const ORDER = { sent: 1, delivered: 2, read: 3, failed: 4 };

function textOf(m) {
  switch (m.type) {
    case "text": return m.text?.body || "";
    case "button": return m.button?.text || "";
    case "interactive": return m.interactive?.button_reply?.title || m.interactive?.list_reply?.title || "";
    case "image": case "video": case "document":
      return `[${m.type}]` + (m[m.type]?.caption ? " " + m[m.type].caption : "") + (m.document?.filename ? " " + m.document.filename : "");
    case "location": return `[location] ${m.location?.name || ""} ${m.location?.latitude},${m.location?.longitude}`.trim();
    default: return `[${m.type || "message"}]`;
  }
}

export default async (req) => {
  const cfg = await getMsgConfig();
  const url = new URL(req.url);

  if (req.method === "GET") {
    const ok = url.searchParams.get("hub.mode") === "subscribe" && safeEqual(url.searchParams.get("hub.verify_token") || "", cfg.wa.verifyToken);
    return ok
      ? new Response(url.searchParams.get("hub.challenge") || "", { headers: { "content-type": "text/plain" } })
      : new Response("Forbidden", { status: 403 });
  }
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const raw = await req.text();
  const appSecret = reveal(cfg.wa.appSecret);
  const sig = req.headers.get("x-hub-signature-256") || "";
  if (!appSecret || !sig) return new Response("Forbidden", { status: 403 });
  const want = "sha256=" + crypto.createHmac("sha256", appSecret).update(raw).digest("hex");
  if (!safeEqual(sig, want)) return new Response("Forbidden", { status: 403 });

  let body;
  try { body = JSON.parse(raw); } catch { return new Response("Bad request", { status: 400 }); }

  for (const entry of body.entry || []) {
    for (const ch of entry.changes || []) {
      const v = ch.value || {};
      const names = Object.fromEntries((v.contacts || []).map((c) => [c.wa_id, c.profile?.name || ""]));

      for (const m of v.messages || []) {
        let c = await findByPhone(m.from);
        const prev = c?.phone;
        if (!c) c = newContact({ name: names[m.from] || "+" + m.from, phone: "+" + m.from, source: "WhatsApp" }, "WhatsApp");
        if ((c.acts || []).slice(-40).some((a) => a.mid === m.id)) continue; // Meta retries deliveries
        const t = textOf(m);
        addAct(c, "wa-in", t, { mid: m.id });
        c.unread = (c.unread || 0) + 1;
        if (/^\s*(stop|unsubscribe)\s*$/i.test(t)) { c.optOut = true; addAct(c, "system", "Customer asked to stop messages (opted out)."); }
        if (/^\s*(start|subscribe)\s*$/i.test(t) && c.optOut) { c.optOut = false; addAct(c, "system", "Customer opted back in."); }
        await saveContact(c, prev);
      }

      for (const s of v.statuses || []) {
        const c = await findByPhone(s.recipient_id);
        const a = c && (c.acts || []).slice().reverse().find((x) => x.mid === s.id);
        if (!a || (ORDER[s.status] || 0) <= (ORDER[a.st] || 0)) continue;
        a.st = s.status;
        if (s.status === "failed") a.err = s.errors?.[0]?.error_data?.details || s.errors?.[0]?.title || "Not delivered";
        await saveContact(c, c.phone);
      }
    }
  }
  return new Response("OK");
};
