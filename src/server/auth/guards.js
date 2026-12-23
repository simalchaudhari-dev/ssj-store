import { ApiError } from "../http";
import { adminRepo } from "../repos/admin";
import { userRepo } from "../repos/users";
import { readSession } from "./session";

/**
 * Use these at the top of any protected route handler:
 *
 *   const user  = await requireUser(request);    // logged-in customer (throws 401 otherwise)
 *   const admin = await requireAdmin(request);   // logged-in admin    (throws 401 otherwise)
 */
export async function requireSession(request) {
  const session = await readSession(request, "customer");
  const user = session && (await userRepo.findById(session.sub));
  // sessionVersion mismatch = the password was changed / reset since this cookie was issued
  if (!user || user.sessionVersion !== session.sv) throw new ApiError(401, "UNAUTHENTICATED", "Please log in.");
  return { user, session };
}

export async function requireUser(request) {
  return (await requireSession(request)).user;
}

/** The logged-in customer, or null for a guest (used where both may call, e.g. checkout). */
export async function optionalUser(request) {
  try {
    return await requireUser(request);
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) return null;
    throw e;
  }
}

// Every admin API call re-checks the admin row (so a password reset signs the admin out). The row is kept for a few seconds
// so a screen that fires a dozen requests does not make a dozen identical database queries.
const adminCache = (globalThis.__jssAdminCache ||= new Map());
const ADMIN_TTL_MS = 10_000;
async function cachedAdmin(username) {
  const hit = adminCache.get(username);
  if (hit && Date.now() - hit.at < ADMIN_TTL_MS) return hit.row;
  const row = await adminRepo.findByUsername(username);
  adminCache.set(username, { row, at: Date.now() });
  return row;
}

/** Drop the cached admin row (after a password change) so the new sessionVersion is seen at once. */
export const forgetAdmin = (username) => adminCache.delete(username);

export async function requireAdmin(request) {
  const s = await readSession(request, "admin");
  const admin = s && (await cachedAdmin(s.sub));
  // sessionVersion mismatch = the admin password was reset since this cookie was issued
  if (!admin || (admin.sessionVersion || 0) !== (s.sv || 0)) throw new ApiError(401, "UNAUTHENTICATED", "Admin login required.");
  return { username: admin.username, role: "admin" };
}
