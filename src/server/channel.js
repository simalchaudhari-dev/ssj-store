import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { ApiError, json } from "./http";
import { deriveKey } from "./crypto";

/*
 * "Secure channel" for the Admin > Settings API: its requests and responses travel as AES-256-GCM ciphertext
 * ({ "enc": "<base64url>" }), so the Network tab shows no readable settings.
 *
 * The admin screen asks for a channel (GET .../channel -> { id, key }), then sends the id in the x-chan header.
 * The key is derived on the server from DATA_ENCRYPTION_KEY + the admin's name + the id, valid for 12 hours.
 * Be clear about what this is: the browser must be able to decrypt what it shows, so this hides data from casual viewing
 * (screen sharing, proxy / extension logs), NOT from the logged-in admin who inspects the page. The real protections are
 * HTTPS, the admin login, and secrets staying out of the list (they are fetched one at a time with the admin password).
 */
const TTL_MS = 12 * 3600_000;

function keyFor(username, id) {
  const ts = Number(String(id).split(".")[0]);
  if (!Number.isFinite(ts) || Date.now() - ts > TTL_MS || ts > Date.now() + 60_000) throw new ApiError(400, "CHANNEL_EXPIRED", "The secure connection expired. Reload the page.");
  return deriveKey(`admin-channel:${username}:${id}`);
}

/** A fresh channel for this admin. */
export function openChannel(username) {
  const id = `${Date.now()}.${randomBytes(8).toString("hex")}`;
  return { id, key: keyFor(username, id).toString("base64") };
}

/** The channel named by the x-chan header (required). */
export function channelFor(request, username) {
  const id = request.headers.get("x-chan");
  if (!id) throw new ApiError(400, "CHANNEL_REQUIRED", "Secure connection required. Reload the page.");
  return { key: keyFor(username, id) };
}

function seal(key, data) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([c.update(JSON.stringify(data), "utf8"), c.final()]);
  return Buffer.concat([iv, ct, c.getAuthTag()]).toString("base64url"); // iv | ciphertext | tag (what WebCrypto expects)
}

function open(key, text) {
  try {
    const b = Buffer.from(String(text), "base64url");
    const d = createDecipheriv("aes-256-gcm", key, b.subarray(0, 12));
    d.setAuthTag(b.subarray(b.length - 16));
    return JSON.parse(Buffer.concat([d.update(b.subarray(12, b.length - 16)), d.final()]).toString("utf8"));
  } catch {
    throw new ApiError(400, "BAD_SEALED_BODY", "Could not read the request. Reload the page and try again.");
  }
}

/** JSON response whose body is { enc }. */
export const sealedJson = (channel, data, status = 200) => json({ enc: seal(channel.key, data) }, status);

/** Read + decrypt + validate a sealed request body. */
export async function readSealed(request, channel, schema) {
  let body;
  try { body = await request.json(); } catch { throw new ApiError(400, "INVALID_JSON", "Request body must be valid JSON."); }
  if (!body || typeof body.enc !== "string") throw new ApiError(400, "BAD_SEALED_BODY", "Could not read the request. Reload the page and try again.");
  return schema.parse(open(channel.key, body.enc));
}
