import { query } from "./pool";

/* ADMIN USERS on Postgres (table "AdminUser", created by `npm run db:seed`). */
export const adminRepo = {
  /** Postgres always has an admin table; whether an admin exists is decided by the login itself. */
  async available() { return true; },
  async findByUsername(username) {
    const r = await query(`SELECT id, username, "passwordHash", "sessionVersion" FROM "AdminUser" WHERE username = $1`, [username]);
    return r.rows[0] || null;
  },
  /** New password hash; sessionVersion + 1 signs out every other admin session. Returns the new sessionVersion. */
  async updatePassword(username, passwordHash) {
    const r = await query(`UPDATE "AdminUser" SET "passwordHash" = $2, "sessionVersion" = "sessionVersion" + 1, "updatedAt" = (now() AT TIME ZONE 'UTC') WHERE username = $1 RETURNING "sessionVersion"`, [username, passwordHash]);
    return r.rows[0]?.sessionVersion ?? null;
  },
};
