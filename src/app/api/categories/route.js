import { handle, json } from "@/server/http";
import { listCategories } from "@/server/api/catalogService";

export const dynamic = "force-dynamic";

/** GET /api/categories -> { items: [{ id, name, icon, productCount }] }  (productCount = visible products) */
export const GET = handle(async () => json({ items: await listCategories() }, 200, { "Cache-Control": "public, max-age=0, must-revalidate", "CDN-Cache-Control": "s-maxage=30, stale-while-revalidate=120", "Vercel-CDN-Cache-Control": "s-maxage=30, stale-while-revalidate=120" }));
