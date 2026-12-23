import { clientIp, handle, json, readJson } from "@/server/http";
import { loginSchema } from "@/server/auth/schemas";
import { authenticate, publicUser } from "@/server/auth/service";
import { clearSessionCookie, createToken, setSessionCookie } from "@/server/auth/session";

/** POST /api/auth/login  { identifier (email or mobile), password, remember? }  ->  200 { user } */
export const POST = handle(async (request) => {
  const { identifier, password, remember } = await readJson(request, loginSchema);
  const user = await authenticate({ identifier, password }, clientIp(request));
  const token = await createToken("customer", { sub: user.id, sv: user.sessionVersion, remember });
  // a customer login ends any admin session in this browser (one role at a time)
  return clearSessionCookie(setSessionCookie(json({ user: publicUser(user) }), "customer", token, { remember }), "admin");
});
