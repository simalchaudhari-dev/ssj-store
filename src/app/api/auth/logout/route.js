import { handle, json } from "@/server/http";
import { clearSessionCookie } from "@/server/auth/session";

/** POST /api/auth/logout  ->  200 { ok: true }  (clears the session cookie on this device) */
export const POST = handle(async () => clearSessionCookie(json({ ok: true }), "customer"));
