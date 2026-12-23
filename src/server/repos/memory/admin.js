import { adminCredentials } from "../../config";
import { hashPassword } from "../../auth/password";

/* ADMIN USER in memory: the single admin from ADMIN_USERNAME / ADMIN_PASSWORD (or admin / admin123 in demo mode). */
const cache = (globalThis.__jssAdminHash ||= { password: null, hash: null });

export const adminRepo = {
  async available() { return Boolean(adminCredentials()); },
  async findByUsername(username) {
    const c = adminCredentials();
    if (!c || c.username !== username) return null;
    if (cache.password !== c.password) { cache.hash = await hashPassword(c.password); cache.password = c.password; }
    return { id: "env-admin", username: c.username, passwordHash: cache.hash, sessionVersion: 0 };
  },
};
