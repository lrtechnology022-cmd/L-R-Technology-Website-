// Public: Meta webhook. Meta calls it to verify the URL (GET) and to deliver (POST, signed with the app secret):
// WhatsApp messages and delivery receipts, and Facebook / Instagram lead-ad forms (Page "leadgen" events).
import crypto from "node:crypto";
import { safeEqual } from "../lib/auth.mjs";
import { getMsgConfig, reveal, findByPhone, newContact, saveContact, addAct, sendWhatsApp, importMetaLead, personalise } from "../lib/crm.mjs";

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
  const sig = req.headers.get("x-hub-signature-256") || "";
  const secrets = [reveal(cfg.wa.appSecret), reveal(cfg.meta.appSecret)].filter(Boolean);
  const signed = sig && secrets.some((k) => safeEqual(sig, "sha256=" + crypto.createHmac("sha256", k).update(raw).digest("hex")));
  if (!signed) return new Response("Forbidden", { status: 403 });

  let body;
  try { body = JSON.parse(raw); } catch { return new Response("Bad request", { status: 400 }); }

  // Facebook Page: a lead-ad form was submitted (Facebook or Instagram ad).
  if (body.object === "page") {
    for (const entry of body.entry || []) {
      for (const ch of entry.changes || []) {
        if (ch.field !== "leadgen" || !ch.value?.leadgen_id) continue;
        if (cfg.meta.pageId && String(ch.value.page_id || entry.id) !== String(cfg.meta.pageId)) continue;
        try { await importMetaLead(cfg, String(ch.value.leadgen_id)); } catch (e) { console.error("lead import failed", e.message); }
      }
    }
    return new Response("OK");
  }

  for (const entry of body.entry || []) {
    for (const ch of entry.changes || []) {
      const v = ch.value || {};
      const names = Object.fromEntries((v.contacts || []).map((c) => [c.wa_id, c.profile?.name || ""]));

      for (const m of v.messages || []) {
        let c = await findByPhone(m.from);
        const prev = c?.phone;
        const ad = m.referral || null, isNew = !c;
        if (!c) c = newContact({ name: names[m.from] || "+" + m.from, phone: "+" + m.from, source: ad ? "WhatsApp ad" : "WhatsApp", tags: ad ? ["WhatsApp ad"] : [] }, "WhatsApp");
        if ((c.acts || []).slice(-40).some((a) => a.mid === m.id)) continue; // Meta retries deliveries
        const t = textOf(m);
        // Click-to-WhatsApp ads (Facebook / Instagram) attach the ad the customer tapped.
        if (ad) {
          const u = ad.source_url || "", net = /instagram/i.test(u) ? "Instagram" : /facebook|fb\.(me|com)/i.test(u) ? "Facebook" : "Meta";
          addAct(c, "enquiry", `Came from ${net == "Instagram" ? "an" : "a"} ${net} ${ad.source_type === "post" ? "post" : "ad"} (click to WhatsApp)${ad.headline ? ": “" + ad.headline + "”" : ""}${u ? "\n" + u : ""}`);
        }
        addAct(c, "wa-in", t, { mid: m.id });
        c.unread = (c.unread || 0) + 1;
        if (/^\s*(stop|unsubscribe)\s*$/i.test(t)) { c.optOut = true; addAct(c, "system", "Customer asked to stop messages (opted out)."); }
        if (/^\s*(start|subscribe)\s*$/i.test(t) && c.optOut) { c.optOut = false; addAct(c, "system", "Customer opted back in."); }
        await saveContact(c, prev);
        // Automatic welcome reply to a new WhatsApp enquiry (free text is allowed: the customer just wrote to us).
        if (isNew && cfg.wa.autoReply && !c.optOut) {
          const msg = personalise(cfg.wa.autoReply, c);
          const r = await sendWhatsApp(cfg, c.phone, { text: msg }).catch((e) => ({ ok: false, error: e.message }));
          addAct(c, r.ok ? "wa-out" : "system", r.ok ? msg : "Automatic reply not sent: " + r.error, r.ok ? { mid: r.id, st: "sent", auto: true } : {});
          await saveContact(c, c.phone);
        }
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
