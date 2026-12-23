import { handle, json, readJson } from "@/server/http";
import { requireSession } from "@/server/auth/guards";
import { changePasswordSchema } from "@/server/auth/schemas";
import { changePassword, publicUser } from "@/server/auth/service";
import { createToken, setSessionCookie } from "@/server/auth/session";

/**
 * POST /api/auth/change-password  { currentPassword, newPassword }  ->  200 { user }
 * Every other device is signed out; this device gets a fresh cookie.
 */
export const POST = handle(async (request) => {
  const { user, session } = await requireSession(request);
  const data = await readJson(request, changePasswordSchema);
  const updated = await changePassword(user, data);
  const token = await createToken("customer", { sub: updated.id, sv: updated.sessionVersion, remember: session.remember });
  return setSessionCookie(json({ user: publicUser(updated) }), "customer", token, { remember: session.remember });
});
