import { handle, json } from "@/server/http";
import { listPolicies } from "@/server/api/contentService";

export const dynamic = "force-dynamic";

/** GET /api/policies -> { items: [{ key, title, updatedAt }] } */
export const GET = handle(async () => json({ items: await listPolicies() }));
