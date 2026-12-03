// Drop-in replacement for the parts of @netlify/blobs this site uses, backed by Google Cloud Storage.
// Every store is a folder in one bucket: gs://$BLOB_BUCKET/<store>/<key>. Blob metadata is kept as
// custom object metadata (field "blobmeta", JSON).
import { Storage } from "@google-cloud/storage";

let bucket;
function getBucket() {
  if (!bucket) {
    const name = process.env.BLOB_BUCKET;
    if (!name) throw new Error("BLOB_BUCKET is not configured");
    bucket = new Storage().bucket(name);
  }
  return bucket;
}

const notFound = (e) => e?.code === 404;

function decode(buf, type) {
  if (type === "json") return JSON.parse(buf.toString("utf8"));
  if (type === "arrayBuffer") return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  return buf.toString("utf8");
}

function toBuffer(data) {
  if (Buffer.isBuffer(data)) return data;
  if (data instanceof ArrayBuffer) return Buffer.from(data);
  if (ArrayBuffer.isView(data)) return Buffer.from(data.buffer, data.byteOffset, data.byteLength);
  return Buffer.from(String(data));
}

export function getStore({ name }) {
  const prefix = name + "/";
  const file = (key) => getBucket().file(prefix + key);

  async function getWithMetadata(key, { type } = {}) {
    try {
      const f = file(key);
      const [[buf], [meta]] = await Promise.all([f.download(), f.getMetadata()]);
      let metadata = {};
      try { metadata = JSON.parse(meta.metadata?.blobmeta || "{}"); } catch {}
      if (!metadata.type && meta.contentType && meta.contentType !== "application/octet-stream") metadata.type = meta.contentType;
      return { data: decode(buf, type), metadata, etag: meta.etag };
    } catch (e) {
      if (notFound(e)) return null;
      throw e;
    }
  }

  async function set(key, data, { metadata } = {}) {
    await file(key).save(toBuffer(data), {
      resumable: false,
      contentType: metadata?.type || "application/octet-stream",
      metadata: { metadata: { blobmeta: JSON.stringify(metadata || {}) } },
    });
  }

  return {
    async get(key, { type } = {}) {
      try {
        const [buf] = await file(key).download();
        return decode(buf, type);
      } catch (e) {
        if (notFound(e)) return null;
        throw e;
      }
    },
    getWithMetadata,
    set,
    setJSON: (key, value, opts) => set(key, JSON.stringify(value), opts),
    async delete(key) {
      try { await file(key).delete(); } catch (e) { if (!notFound(e)) throw e; }
    },
    async list({ prefix: p = "" } = {}) {
      const [files] = await getBucket().getFiles({ prefix: prefix + p, autoPaginate: true });
      return { blobs: files.map((f) => ({ key: f.name.slice(prefix.length), etag: f.metadata?.etag })), directories: [] };
    },
  };
}
