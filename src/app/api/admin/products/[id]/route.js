import { handle, intParam, json, readJson } from "@/server/http";
import { requireAdmin } from "@/server/auth/guards";
import { productUpdate } from "@/server/api/schemas";
import { deleteProduct, getProduct, updateProduct } from "@/server/api/catalogService";

export const dynamic = "force-dynamic";
const idOf = async (params) => intParam((await params).id, "Product");

/** GET /api/admin/products/:id -> { product } (hidden products too) */
export const GET = handle(async (request, { params }) => {
  await requireAdmin(request);
  return json({ product: await getProduct(await idOf(params), { admin: true }) });
});

/** PATCH /api/admin/products/:id  any of { name, cat, price, mrp, unit, stock, image, desc, active, brand, rating } -> { product } */
export const PATCH = handle(async (request, { params }) => {
  await requireAdmin(request);
  return json({ product: await updateProduct(await idOf(params), await readJson(request, productUpdate)) });
});

/** DELETE /api/admin/products/:id -> { ok }  (old orders keep their own copy of the name and price) */
export const DELETE = handle(async (request, { params }) => {
  await requireAdmin(request);
  await deleteProduct(await idOf(params));
  return json({ ok: true });
});
