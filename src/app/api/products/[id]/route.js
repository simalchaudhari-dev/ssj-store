import { handle, intParam, json } from "@/server/http";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
import { getProduct } from "@/server/api/catalogService";

export const dynamic = "force-dynamic";

/** GET /api/products/:id -> { product }  :id is the numeric id or the product uuid  (404 for hidden products) */
export const GET = handle(async (_request, { params }) => json({ product: await getProduct(UUID.test((await params).id) ? (await params).id : intParam((await params).id, "Product")) }));
