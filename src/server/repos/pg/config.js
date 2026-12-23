import { decrypt, encrypt } from "../../crypto";
import { NOW_UTC, query } from "./pool";

/* INTEGRATION SETTINGS on Postgres (table "Config"). Values are encrypted at rest. */
export const configRepo = {
  async all() {
    const r = await query(`SELECT key, value FROM "Config"`);
    const out = {};
    for (const x of r.rows) {
      try { out[x.key] = decrypt(x.value); } catch (e) {
        if (/DATA_ENCRYPTION_KEY/.test(e?.message || "")) throw e; // key missing: configuration error
        console.error(`[config] ${x.key} cannot be decrypted (encryption key changed?): enter it again in Admin > Settings`); // skipped: shows as "Not set"
      }
    }
    return out;
  },
  async set(key, value) {
    await query(
      `INSERT INTO "Config" (key, value, "updatedAt") VALUES ($1,$2, ${NOW_UTC}) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, "updatedAt" = ${NOW_UTC}`,
      [key, encrypt(value)],
    );
  },
  async remove(key) { await query(`DELETE FROM "Config" WHERE key = $1`, [key]); },
};
