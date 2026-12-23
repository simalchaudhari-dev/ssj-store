import { clientIp, handle, json, readJson } from "@/server/http";
import { adminLoginSchema } from "@/server/auth/schemas";
import { authenticateAdmin } from "@/server/auth/service";
import { clearSessionCookie, createToken, setSessionCookie } from "@/server/auth/session";

/** POST /api/admin/auth/login  { username, password }  ->  200 { admin }  (separate cookie from customers, 8 hours) */
export const POST = handle(async (request) => {
  const creds = await readJson(request, adminLoginSchema);
  const admin = await authenticateAdmin(creds, clientIp(request));
  const token = await createToken("admin", { sub: admin.username, sv: admin.sessionVersion });
  // an admin login ends any customer session in this browser (one role at a time)
  return clearSessionCookie(setSessionCookie(json({ admin: { username: admin.username, role: "admin" } }), "admin", token), "customer");
});
