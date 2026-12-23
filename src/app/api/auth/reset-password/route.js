import { clientIp, handle, json, readJson } from "@/server/http";
import { resetSchema } from "@/server/auth/schemas";
import { resetPassword } from "@/server/auth/service";
import { clearSessionCookie } from "@/server/auth/session";

/** POST /api/auth/reset-password  { email, code | resetToken, password }  ->  200 { ok }  (all existing sessions are signed out) */
export const POST = handle(async (request) => {
  const data = await readJson(request, resetSchema);
  await resetPassword(data, clientIp(request));
  return clearSessionCookie(json({ ok: true, message: "Your password has been changed. Please log in." }), "customer");
});
