import { after } from "next/server";
import { clientIp, handle, json, readJson } from "@/server/http";
import { sendWelcomeMail } from "@/server/mail";
import { registerSchema } from "@/server/auth/schemas";
import { publicUser, register } from "@/server/auth/service";
import { clearSessionCookie, createToken, setSessionCookie } from "@/server/auth/session";

/** POST /api/auth/register  { name, email, phone, password }  ->  201 { user }  (logs the user in and emails a welcome message) */
export const POST = handle(async (request) => {
  const data = await readJson(request, registerSchema);
  const user = await register(data, clientIp(request));
  after(() => sendWelcomeMail(user.email, user.name)); // sent after the response, so registering is never slowed down
  const token = await createToken("customer", { sub: user.id, sv: user.sessionVersion, remember: true });
  return clearSessionCookie(setSessionCookie(json({ user: publicUser(user) }, 201), "customer", token, { remember: true }), "admin");
});
