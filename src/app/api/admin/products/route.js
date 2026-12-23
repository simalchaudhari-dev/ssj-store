import { handle, json, readJson, readQuery } from "@/server/http";
import { requireAdmin } from "@/server/auth/guards";
import { productCreate, productQuery } from "@/server/api/schemas";
import { createProduct, listProducts } from "@/server/api/catalogService";

export const dynamic = "force-dynamic";

/** GET /api/admin/products?q=&cat=&stock=low|out&active=true|false&sort=&page=&limit= -> paged list, hidden products included */
export const GET = handle(async (request) => {
  await requireAdmin(request);
  return json(await listProducts(readQuery(request, productQuery), { admin: true }));
});

/** POST /api/admin/products  { name, cat, price, brand?, mrp?, unit?, stock?, image?, desc?, active?, rating? } -> 201 { product } */
export const POST = handle(async (request) => {
  await requireAdmin(request);
  return json({ product: await createProduct(await readJson(request, productCreate)) }, 201);
});
