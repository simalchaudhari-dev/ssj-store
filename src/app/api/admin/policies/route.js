import { handle, json } from "@/server/http";
import { requireAdmin } from "@/server/auth/guards";
import { listPolicies } from "@/server/api/contentService";

export const dynamic = "force-dynamic";

/** GET /api/admin/policies -> { items: [{ key, title, updatedAt }] } */
export const GET = handle(async (request) => {
  await requireAdmin(request);
  return json({ items: await listPolicies() });
});
