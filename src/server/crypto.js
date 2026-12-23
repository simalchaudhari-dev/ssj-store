import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes } from "node:crypto";

/*
 * Field-level encryption for customer personal data stored in Postgres (name, email, mobile, address, notes).
 *
 *  - encrypt / decrypt: AES-256-GCM, a fresh random IV per value, stored as "enc:v1:<base64url(iv | tag | ciphertext)>".
 *    GCM also detects tampering: a modified value fails to decrypt instead of returning garbage.
 *  - blindIndex: HMAC-SHA256 of the lower-cased value. Encrypted columns cannot be searched or made unique, so the
 *    database keeps this hash next to them (User.emailHash / phoneHash, Order.phoneHash) for exact-match lookups.
 *
 * The single secret is DATA_ENCRYPTION_KEY (32 random bytes, base64). Two independent sub-keys are derived from it
 * (one for encryption, one for the index). If the key is lost the encrypted data cannot be recovered: back it up.
 * Empty values are stored as-is (nothing to protect). Values without the "enc:v1:" prefix are returned unchanged,
 * which is what lets rows written before encryption was switched on keep working until `npm run db:encrypt` runs.
 */
const PREFIX = "enc:v1:";
let keys;

function loadKeys() {
  if (keys) return keys;
  const raw = process.env.DATA_ENCRYPTION_KEY || "";
  const master = Buffer.from(raw, "base64");
  if (master.length !== 32) {
    throw new Error("DATA_ENCRYPTION_KEY is missing or invalid. Generate one with: node -e \"console.log(require('crypto').randomBytes(32).toString('base64'))\"");
  }
  const derive = (info) => Buffer.from(hkdfSync("sha256", master, Buffer.alloc(0), info, 32));
  keys = { enc: derive("jss-pii-encryption-v1"), idx: derive("jss-pii-blind-index-v1"), derive };
  return keys;
}

/** Another independent 32-byte key derived from the master key (used by the admin secure channel). */
export const deriveKey = (info) => loadKeys().derive(info);

export const isEncrypted = (v) => typeof v === "string" && v.startsWith(PREFIX);

export function encrypt(value) {
  if (value === null || value === undefined || value === "") return value ?? "";
  if (isEncrypted(value)) return value;
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", loadKeys().enc, iv);
  const data = Buffer.concat([cipher.update(String(value), "utf8"), cipher.final()]);
  return PREFIX + Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64url");
}

export function decrypt(value) {
  if (!isEncrypted(value)) return value;
  const buf = Buffer.from(value.slice(PREFIX.length), "base64url");
  const decipher = createDecipheriv("aes-256-gcm", loadKeys().enc, buf.subarray(0, 12));
  decipher.setAuthTag(buf.subarray(12, 28));
  return Buffer.concat([decipher.update(buf.subarray(28)), decipher.final()]).toString("utf8");
}

/** Deterministic, non-reversible fingerprint used for "WHERE emailHash = ..." lookups and uniqueness. */
export function blindIndex(value) {
  if (value === null || value === undefined || value === "") return null;
  return createHmac("sha256", loadKeys().idx).update(String(value).trim().toLowerCase()).digest("hex");
}

/** Encrypt / decrypt the named fields of a plain object (returns a copy; other fields pass through). */
export function encryptFields(obj, fields) {
  const out = { ...obj };
  for (const f of fields) if (out[f] !== undefined) out[f] = encrypt(out[f]);
  return out;
}
/** Shown instead of a value that cannot be decrypted (wrong / lost DATA_ENCRYPTION_KEY), so one bad row does not break whole lists. */
export const UNREADABLE = "[unreadable: encryption key changed]";

export function decryptFields(obj, fields) {
  if (!obj) return obj;
  const out = { ...obj };
  for (const f of fields) {
    if (out[f] === undefined) continue;
    try { out[f] = decrypt(out[f]); } catch (e) {
      if (/DATA_ENCRYPTION_KEY/.test(e?.message || "")) throw e; // key missing: a configuration error, fail loudly
      out[f] = UNREADABLE; // key present but the value was encrypted with another key (or was altered)
    }
  }
  return out;
}
