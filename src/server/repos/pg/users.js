import { randomUUID } from "node:crypto";
import { blindIndex, decryptFields, encrypt } from "../../crypto";
import { UniqueViolation } from "../errors";
import { NOW_UTC, iso, query, setClause } from "./pool";

/*
 * USER REPOSITORY on Postgres: same functions and record shape as ../memory/users.js.
 * Personal fields are encrypted on the way in and decrypted on the way out (see ../../crypto.js), so the rest of the
 * app (and the admin panel) only ever sees plain text. email / phone are looked up through their blind-index hashes.
 */
const COLS = `id, name, email, phone, address, city, pincode, "passwordHash", "sessionVersion", "createdAt"`;
const PII = ["name", "email", "phone", "address", "city", "pincode"];
const PATCHABLE = { name: "name", email: "email", phone: "phone", emailHash: "emailHash", phoneHash: "phoneHash", address: "address", city: "city", pincode: "pincode", passwordHash: "passwordHash", sessionVersion: "sessionVersion" };

const row = (r) => (r ? decryptFields({ ...r, createdAt: iso(r.createdAt) }, PII) : null);

/** 23505 = unique violation; the constraint name says which column ("User_emailHash_key" / "User_phoneHash_key"). */
function rethrow(e) {
  if (e?.code === "23505") throw new UniqueViolation(String(e.constraint || "").includes("phone") ? "phone" : "email");
  throw e;
}

/** Plain patch -> encrypted patch, with the hashes kept in step with email / phone. */
function protect(patch) {
  const out = { ...patch };
  for (const f of PII) if (out[f] !== undefined) out[f] = encrypt(out[f]);
  if (patch.email !== undefined) out.emailHash = blindIndex(patch.email);
  if (patch.phone !== undefined) out.phoneHash = blindIndex(patch.phone);
  return out;
}

export const userRepo = {
  async findById(id) { return row((await query(`SELECT ${COLS} FROM "User" WHERE id = $1`, [id])).rows[0]); },
  async findByEmail(email) { return row((await query(`SELECT ${COLS} FROM "User" WHERE "emailHash" = $1`, [blindIndex(email)])).rows[0]); },
  async findByPhone(phone) { return row((await query(`SELECT ${COLS} FROM "User" WHERE "phoneHash" = $1`, [blindIndex(phone)])).rows[0]); },

  async create(d) {
    const p = protect({ name: d.name, email: d.email, phone: d.phone, address: d.address || "", city: d.city || "", pincode: d.pincode || "" });
    try {
      const r = await query(
        `INSERT INTO "User" (id, name, email, phone, "emailHash", "phoneHash", address, city, pincode, "passwordHash", "sessionVersion", "updatedAt")
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11, ${NOW_UTC}) RETURNING ${COLS}`,
        [randomUUID(), p.name, p.email, p.phone, p.emailHash, p.phoneHash, p.address, p.city, p.pincode, d.passwordHash, d.sessionVersion || 0],
      );
      return row(r.rows[0]);
    } catch (e) { return rethrow(e); }
  },

  async update(id, patch) {
    const { sets, values } = setClause(protect(patch), PATCHABLE, 2);
    if (!sets.length) return this.findById(id);
    try {
      const r = await query(`UPDATE "User" SET ${sets.join(", ")}, "updatedAt" = ${NOW_UTC} WHERE id = $1 RETURNING ${COLS}`, [id, ...values]);
      return row(r.rows[0]);
    } catch (e) { return rethrow(e); }
  },

  async list() { return (await query(`SELECT ${COLS} FROM "User" ORDER BY "createdAt"`)).rows.map(row); },
  async remove(id) { return (await query(`DELETE FROM "User" WHERE id = $1`, [id])).rowCount > 0; },
  async count() { return (await query(`SELECT count(*)::int AS n FROM "User"`)).rows[0].n; },
};
