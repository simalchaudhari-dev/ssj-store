import { ApiError } from "./http";
import { configRepo } from "./repos/config";
import { useDatabase } from "./repos/mode";
import { hit } from "./auth/rateLimit";

/*
 * Integration settings: the SMTP (email) and Cloudinary (images) values.
 * They normally come from .env, and the admin can override them in Admin > Settings (saved encrypted in the database,
 * so it also works on hosting where .env cannot be edited). A value saved in the database wins over .env.
 * When a database is in use, ALL of these values live only in the database (encrypted with DATA_ENCRYPTION_KEY, decrypted by the
 * app when it sends mail / uploads images); .env is not read for them. `npm run db:config-from-env` copies the .env values into the
 * database once. Without a database (tests) the .env values are used. Passwords and keys show behind an eye button, so only admins may call these APIs.
 */
export const GROUPS = [
  {
    id: "smtp", title: "Email (SMTP)", text: "Sends password-reset codes and welcome emails.",
    fields: [
      { key: "SMTP_HOST", label: "SMTP host", placeholder: "smtp.gmail.com" },
      { key: "SMTP_PORT", label: "SMTP port", placeholder: "587", hint: "465 = SSL, 587 = STARTTLS." },
      { key: "SMTP_SECURE", label: "SMTP secure", placeholder: "auto", hint: "true or false. Leave empty for automatic (true only on port 465)." },
      { key: "SMTP_USER", label: "SMTP user", placeholder: "no-reply@yourdomain.com" },
      { key: "SMTP_PASS", label: "SMTP password", secret: true, dbOnly: true, hint: "For Gmail use an App Password." },
      { key: "MAIL_FROM", label: "Mail from", placeholder: "JSS Store <no-reply@yourdomain.com>", hint: "Sender shown to the customer. Many providers need it to match the SMTP user." },
    ],
  },
  {
    id: "cloudinary", title: "Images (Cloudinary)", text: "Product pictures are uploaded here.",
    fields: [
      { key: "CLOUDINARY_CLOUD_NAME", label: "Cloud name" },
      { key: "CLOUDINARY_API_KEY", label: "API key", secret: true, dbOnly: true },
      { key: "CLOUDINARY_API_SECRET", label: "API secret", secret: true, dbOnly: true },
      { key: "CLOUDINARY_FOLDER", label: "Folder", placeholder: "jss", hint: "All uploads go into this folder of your media library." },
    ],
  },
];
const FIELDS = new Map(GROUPS.flatMap((g) => g.fields.map((f) => [f.key, f])));

/** The .env value of a field: ignored whenever the database is in use. */
const fromEnv = (f) => (useDatabase() ? "" : process.env[f.key] || "");

const cache = (globalThis.__jssIntegrations ||= { at: 0, values: null });
const TTL_MS = 15_000;

async function overrides() {
  if (cache.values && Date.now() - cache.at < TTL_MS) return cache.values;
  const values = await configRepo.all().catch((e) => { console.error("[config] could not read settings:", e?.code || e?.message); return cache.values || {}; });
  cache.values = values; cache.at = Date.now();
  return values;
}

/** The effective value of every integration key: the saved setting, else .env. */
export async function integrationEnv() {
  const o = await overrides();
  const out = {};
  for (const [key, f] of FIELDS) out[key] = Object.hasOwn(o, key) ? o[key] : fromEnv(f);
  return out;
}

/** What the admin screen shows (admin only). */
export async function describeIntegrations() {
  const o = await overrides();
  return GROUPS.map((g) => ({
    id: g.id, title: g.title, text: g.text,
    fields: g.fields.map((f) => {
      const fromDb = Object.hasOwn(o, f.key);
      const value = fromDb ? o[f.key] : fromEnv(f);
      return { key: f.key, label: f.label, secret: !!f.secret, dbOnly: useDatabase(), placeholder: f.placeholder || "", hint: f.hint || "", set: value !== "", source: fromDb ? "database" : value ? "env" : "unset", value: f.secret ? "" : value }; // secrets are never in the list: see revealIntegration
    }),
  }));
}

/**
 * Returns ONE secret (password / API key / API secret) to the logged-in admin, when they press the eye button.
 * The secrets are not part of the normal list, so they are not in every page load. Rate limited.
 */
export async function revealIntegration(username, { key }) {
  const f = FIELDS.get(key);
  if (!f || !f.secret) throw new ApiError(422, "VALIDATION_ERROR", "That setting cannot be revealed.");
  const r = hit(`reveal:${username}`, { max: 30, windowMs: 60_000 });
  if (!r.ok) throw new ApiError(429, "TOO_MANY_REQUESTS", `Too many requests. Try again in ${r.retryAfter}s.`, { headers: { "Retry-After": String(r.retryAfter) } });
  const o = await overrides();
  return Object.hasOwn(o, key) ? o[key] : fromEnv(f);
}

const bad = (key, msg) => new ApiError(422, "VALIDATION_ERROR", msg, { fields: { [key]: msg } });

/**
 * values: { KEY: "text" }  save this value
 *         { KEY: null }    forget the saved value, use .env again
 * An empty value clears the field.
 */
export async function saveIntegrations(values) {
  const todo = [];
  for (const [key, raw] of Object.entries(values)) {
    const f = FIELDS.get(key);
    if (!f) throw new ApiError(422, "VALIDATION_ERROR", `Unknown setting ${key}.`);
    if (raw === null) { todo.push([key, null]); continue; }
    const v = String(raw).trim();
    if (key === "SMTP_PORT" && v !== "" && !(/^\d+$/.test(v) && +v >= 1 && +v <= 65535)) throw bad(key, "Enter a port number (1 to 65535).");
    if (key === "SMTP_SECURE" && !["", "true", "false"].includes(v.toLowerCase())) throw bad(key, "Use true, false or leave empty.");
    if (key === "CLOUDINARY_FOLDER" && !/^[A-Za-z0-9_\-/]*$/.test(v)) throw bad(key, "Letters, numbers, - _ and / only.");
    if (/[\r\n]/.test(v)) throw bad(key, "Must be a single line.");
    todo.push([key, key === "SMTP_SECURE" ? v.toLowerCase() : v]);
  }
  for (const [key, v] of todo) { if (v === null) await configRepo.remove(key); else await configRepo.set(key, v); }
  cache.values = null; // read fresh next time
  return describeIntegrations();
}
