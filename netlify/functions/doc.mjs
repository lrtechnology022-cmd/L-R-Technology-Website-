// Public: shows one quotation or invoice by its unguessable id (the link printed as a QR code on the document).
import { docStore, siteStore, json, getPayConfig, BILL_DEFAULTS } from "../lib/auth.mjs";

export const config = { path: "/api/doc/:id" };

export default async (req, context) => {
  if (req.method !== "GET") return json({ error: "Method not allowed." }, 405);
  const id = String(context.params?.id || new URL(req.url).pathname.split("/").pop());
  if (!/^[A-Za-z0-9_-]{16,40}$/.test(id)) return json({ error: "This document link is not valid." }, 400);
  const doc = await docStore().get(id, { type: "json" });
  if (!doc || doc.deleted) return json({ error: "This document is not available. It may have been withdrawn." }, 404);
  const site = siteStore();
  const [bill, content, pay] = await Promise.all([site.get("billing", { type: "json" }), site.get("content", { type: "json" }), getPayConfig()]);
  const s = content?.settings || {};
  const co = { ...BILL_DEFAULTS, ...(bill || {}), sigImg: s.sigImg || "", sigName: s.sigName || "", sigTitle: s.sigTitle || "Authorised Signatory" };
  return json({ doc, co, payEnabled: !!(pay.enabled && pay.keyId && pay.secret) });
};
