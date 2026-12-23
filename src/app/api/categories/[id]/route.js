import { handle, json } from "@/server/http";
import { getCategory } from "@/server/api/catalogService";

export const dynamic = "force-dynamic";

/** GET /api/categories/:id -> { category } */
export const GET = handle(async (_request, { params }) => json({ category: await getCategory((await params).id) }));
