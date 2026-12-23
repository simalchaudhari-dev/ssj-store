import { clientIp, handle, json, readJson } from "@/server/http";
import { verifyCodeSchema } from "@/server/auth/schemas";
import { verifyResetCode } from "@/server/auth/service";

/** POST /api/auth/verify-code  { email, code }  ->  200 { resetToken }  (send it to /reset-password with the new password) */
export const POST = handle(async (request) => {
  const data = await readJson(request, verifyCodeSchema);
  const resetToken = await verifyResetCode(data, clientIp(request));
  return json({ resetToken });
});
