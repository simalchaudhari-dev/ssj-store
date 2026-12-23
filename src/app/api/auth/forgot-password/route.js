import { clientIp, handle, json, readJson } from "@/server/http";
import { forgotSchema } from "@/server/auth/schemas";
import { requestPasswordReset } from "@/server/auth/service";

/**
 * POST /api/auth/forgot-password  { email }  ->  200 { message, demoCode? }
 * Always the same answer, whether or not the email has an account.
 * `demoCode` (the 6-digit code) is only returned in demo mode, because no email service is connected yet.
 */
export const POST = handle(async (request) => {
  const { email } = await readJson(request, forgotSchema);
  const result = await requestPasswordReset(email, clientIp(request));
  return json({ message: "If an account exists for this email, a reset code has been sent.", ...result });
});
