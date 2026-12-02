// Serves images uploaded from the admin panel.
import { mediaStore } from "../lib/auth.mjs";

export const config = { path: "/api/media/:key" };

export default async (req, context) => {
  const key = context.params.key;
  if (!/^[a-z0-9-]+$/.test(key || "")) return new Response("Not found", { status: 404 });
  const item = await mediaStore().getWithMetadata(key, { type: "arrayBuffer" });
  if (!item) return new Response("Not found", { status: 404 });
  return new Response(item.data, {
    headers: {
      "content-type": item.metadata?.type || "application/octet-stream",
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
    },
  });
};
