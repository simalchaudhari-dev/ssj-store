import { handle, json } from "@/server/http";
import { publicShop } from "@/server/api/contentService";

export const dynamic = "force-dynamic";

/** GET /api/shop -> { name, tagline, address, phones, email, hours, acceptOrders, lowStockAt, currency, delivery: { fee, freeAbove } } */
export const GET = handle(async () => json(await publicShop(), 200, { "Cache-Control": "public, max-age=0, must-revalidate", "CDN-Cache-Control": "s-maxage=30, stale-while-revalidate=120", "Vercel-CDN-Cache-Control": "s-maxage=30, stale-while-revalidate=120" }));
