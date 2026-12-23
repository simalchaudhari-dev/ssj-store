import { handle, json } from "@/server/http";
import { getPolicy } from "@/server/api/contentService";

export const dynamic = "force-dynamic";

/** GET /api/policies/terms | /api/policies/privacy -> { policy: { key, title, updatedAt, showNotice, sections } } */
export const GET = handle(async (_request, { params }) => json({ policy: await getPolicy((await params).key) }));
