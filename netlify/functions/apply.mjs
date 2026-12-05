// Public: receives internship and job applications from the website forms and stores them for the admin panel.
import crypto from "node:crypto";
import { siteStore, appsStore, json, APP_FIELDS, cleanApp, newAppId } from "../lib/auth.mjs";
import { upsertLead } from "../lib/crm.mjs";

export const config = { path: "/api/apply" };

const LIMIT = 6; // submissions per IP per window
const WINDOW_MS = 10 * 60 * 1000;

export default async (req, context) => {
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);
  const { type, data } = await req.json().catch(() => ({}));
  if (!APP_FIELDS[type] || !data || typeof data !== "object") return json({ error: "Invalid application." }, 400);

  // Honeypot: bots fill hidden fields. Pretend success without storing.
  if (data.hp) return json({ ok: true });

  const clean = cleanApp(type, data);
  if (!clean.name || clean.name.length < 2) return json({ error: "Please enter your full name." }, 400);
  if (!clean.phone && !clean.email) return json({ error: "Please enter a phone number or email address." }, 400);
  if (clean.email && !/^\S+@\S+\.\S+$/.test(clean.email)) return json({ error: "Please enter a valid email address." }, 400);

  const site = siteStore();
  const ipKey = "ratelimit/apply-" + crypto.createHash("sha256").update(context.ip || "unknown").digest("hex").slice(0, 20);
  let rl = (await site.get(ipKey, { type: "json" })) || { n: 0, t: Date.now() };
  if (Date.now() - rl.t > WINDOW_MS) rl = { n: 0, t: Date.now() };
  if (rl.n >= LIMIT) return json({ error: "Too many submissions. Please try again in a few minutes." }, 429);
  rl.n += 1;
  await site.setJSON(ipKey, rl);

  const id = newAppId(type);
  await appsStore().setJSON(id, { id, type, created: new Date().toISOString(), status: "New", notes: "", source: "Website form", data: clean });
  // Contact-form enquiries also go into the CRM as a lead (or onto the existing customer's timeline).
  if (type === "contact" && clean.phone) {
    await upsertLead({ ...clean, source: "Website" }, "Website", "enquiry", `Website enquiry${clean.service ? " (" + clean.service + ")" : ""}: ${clean.msg || "(no message)"}`, true)
      .catch((e) => console.error("CRM", e));
  }
  return json({ ok: true });
};
