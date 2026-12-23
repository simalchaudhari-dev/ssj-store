import { handle, json } from "@/server/http";
import { requireAdmin } from "@/server/auth/guards";

export const dynamic = "force-dynamic";

/** GET /api/admin/auth/me  ->  200 { admin }  or  401 */
export const GET = handle(async (request) => json({ admin: await requireAdmin(request) }));
