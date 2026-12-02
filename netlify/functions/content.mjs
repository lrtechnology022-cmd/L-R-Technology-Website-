// Public, read-only: the content saved from the admin panel. The website falls back to js/data.js for anything not saved here.
import { siteStore, json } from "../lib/auth.mjs";

export const config = { path: "/api/content" };

export default async () => {
  const content = (await siteStore().get("content", { type: "json" })) || {};
  return json(content);
};
