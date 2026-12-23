import { handle, json, readJson } from "@/server/http";
import { forgetAdmin, requireAdmin } from "@/server/auth/guards";
import { changePasswordSchema } from "@/server/auth/schemas";
import { changeAdminPassword } from "@/server/auth/service";
import { createToken, setSessionCookie } from "@/server/auth/session";

export const dynamic = "force-dynamic";

/**
 * POST /api/admin/auth/change-password  { currentPassword, newPassword }  ->  200 { admin }
 * Every other admin session is signed out; this one gets a fresh cookie.
 */
export const POST = handle(async (request) => {
  const admin = await requireAdmin(request);
  const data = await readJson(request, changePasswordSchema);
  const updated = await changeAdminPassword(admin.username, data);
  forgetAdmin(admin.username);
  const token = await createToken("admin", { sub: updated.username, sv: updated.sessionVersion });
  return setSessionCookie(json({ admin: { username: updated.username, role: "admin" } }), "admin", token);
});
