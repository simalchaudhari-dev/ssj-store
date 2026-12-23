import { handle, json, readJson } from "@/server/http";
import { requireAdmin } from "@/server/auth/guards";
import { categoryUpdate } from "@/server/api/schemas";
import { deleteCategory, getCategory, updateCategory } from "@/server/api/catalogService";

export const dynamic = "force-dynamic";

/** GET /api/admin/categories/:id -> { category } */
export const GET = handle(async (request, { params }) => {
  await requireAdmin(request);
  return json({ category: await getCategory((await params).id) });
});

/** PATCH /api/admin/categories/:id  { name?, icon? } -> { category } */
export const PATCH = handle(async (request, { params }) => {
  await requireAdmin(request);
  return json({ category: await updateCategory((await params).id, await readJson(request, categoryUpdate)) });
});

/** DELETE /api/admin/categories/:id -> { ok }   (409 CATEGORY_NOT_EMPTY while it still has products) */
export const DELETE = handle(async (request, { params }) => {
  await requireAdmin(request);
  await deleteCategory((await params).id);
  return json({ ok: true });
});
