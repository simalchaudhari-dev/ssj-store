import { handle, json, readJson } from "@/server/http";
import { requireAdmin } from "@/server/auth/guards";
import { categoryCreate } from "@/server/api/schemas";
import { createCategory, listCategories } from "@/server/api/catalogService";

export const dynamic = "force-dynamic";

/** GET /api/admin/categories -> { items } */
export const GET = handle(async (request) => {
  await requireAdmin(request);
  return json({ items: await listCategories() });
});

/** POST /api/admin/categories  { name, icon? } -> 201 { category } */
export const POST = handle(async (request) => {
  await requireAdmin(request);
  return json({ category: await createCategory(await readJson(request, categoryCreate)) }, 201);
});
