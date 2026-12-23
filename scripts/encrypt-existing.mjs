/*
 * Encrypts the customer data that is already in the database and fills the blind-index hashes.
 *   npm run db:migrate     (adds the emailHash / phoneHash columns)
 *   npm run db:encrypt     (this script)
 *
 * Safe to run again: values that are already encrypted are left alone, and everything runs in one transaction.
 * Needs DATABASE_URL (or DIRECT_URL) and DATA_ENCRYPTION_KEY in .env. Never prints any personal data.
 */
import "dotenv/config";
import pg from "pg";
import { blindIndex, encrypt, isEncrypted } from "../src/server/crypto.js";

const url = new URL(process.env.DIRECT_URL || process.env.DATABASE_URL || "");
url.searchParams.delete("pgbouncer");
const client = new pg.Client({ connectionString: url.toString(), ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 15000 });

const TABLES = [
  { table: "User", id: "id", fields: ["name", "email", "phone", "address", "city", "pincode"], hashes: { emailHash: "email", phoneHash: "phone" } },
  { table: "Order", id: "id", fields: ["customer", "phone", "email", "address", "notes"], hashes: { phoneHash: "phone" } },
];

await client.connect();
try {
  await client.query("BEGIN");
  for (const t of TABLES) {
    const { rows } = await client.query(`SELECT * FROM "${t.table}"`);
    let changed = 0;
    for (const r of rows) {
      const sets = [], vals = [r[t.id]];
      const plainOf = (f) => (isEncrypted(r[f]) ? null : r[f]); // a plain value we can hash / encrypt now
      for (const f of t.fields) {
        if (r[f] && !isEncrypted(r[f])) { vals.push(encrypt(r[f])); sets.push(`"${f}" = $${vals.length}`); }
      }
      for (const [h, src] of Object.entries(t.hashes)) {
        const p = plainOf(src);
        if (p && !r[h]) { vals.push(blindIndex(p)); sets.push(`"${h}" = $${vals.length}`); }
        else if (!p && !r[h]) throw new Error(`${t.table} ${r[t.id]}: ${h} is empty but ${src} is already encrypted; cannot rebuild the hash here.`);
      }
      if (sets.length) { await client.query(`UPDATE "${t.table}" SET ${sets.join(", ")} WHERE ${t.id} = $1`, vals); changed++; }
    }
    console.log(`${t.table}: ${rows.length} rows, ${changed} encrypted / indexed`);
  }
  await client.query("COMMIT");
  console.log("Done.");
} catch (e) {
  await client.query("ROLLBACK").catch(() => {});
  console.error("Failed, nothing was changed:", e.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
