import { handle, json } from "@/server/http";
import { clearSessionCookie } from "@/server/auth/session";

/** POST /api/admin/auth/logout  ->  200 { ok: true } */
export const POST = handle(async () => clearSessionCookie(json({ ok: true }), "admin"));
