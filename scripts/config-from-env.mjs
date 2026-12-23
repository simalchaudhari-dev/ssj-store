/*
 * Copies the SMTP and Cloudinary values from .env into the database (table "Config", encrypted), once.
 *   npm run db:config-from-env
 * A key that is already saved in the database is left alone. Never prints any value.
 * After this the app reads these settings from the database only; edit them in Admin > Settings.
 */
import "dotenv/config";
import pg from "pg";
import { encrypt } from "../src/server/crypto.js";

const KEYS = ["SMTP_HOST", "SMTP_PORT", "SMTP_SECURE", "SMTP_USER", "SMTP_PASS", "MAIL_FROM", "CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET", "CLOUDINARY_FOLDER"];
const u = new URL(process.env.DIRECT_URL || process.env.DATABASE_URL); u.searchParams.delete("pgbouncer");
const db = new pg.Client({ connectionString: u.toString(), ssl: { rejectUnauthorized: false } });
await db.connect();
try {
  for (const k of KEYS) {
    const v = (process.env[k] || "").trim();
    const r = await db.query(`INSERT INTO "Config" (key, value, "updatedAt") VALUES ($1,$2,(now() AT TIME ZONE 'UTC')) ON CONFLICT (key) DO NOTHING`, [k, encrypt(v)]);
    console.log(k.padEnd(24), r.rowCount ? (v ? "saved (encrypted)" : "saved as empty") : "already in the database, left as is");
  }
} finally { await db.end(); }
