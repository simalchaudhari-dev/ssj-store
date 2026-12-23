import { handle, json, readQuery } from "@/server/http";
import { productQuery } from "@/server/api/schemas";
import { listProducts } from "@/server/api/catalogService";

export const dynamic = "force-dynamic";

/**
 * GET /api/products?q=&cat=&sort=featured|newest|name|price|-price|rating&page=1&limit=20
 *   -> { items, page, limit, total, totalPages }   (only visible products)
 */
// the browser always asks again; only the CDN may serve a 30-second-old copy (stock is checked again when an order is placed)
export const GET = handle(async (request) => json(await listProducts(readQuery(request, productQuery)), 200, { "Cache-Control": "public, max-age=0, must-revalidate", "CDN-Cache-Control": "s-maxage=30, stale-while-revalidate=120", "Vercel-CDN-Cache-Control": "s-maxage=30, stale-while-revalidate=120" }));
