import { handle, json, readJson } from "@/server/http";
import { requireAdmin } from "@/server/auth/guards";
import { productBulk } from "@/server/api/schemas";
import { bulkProducts } from "@/server/api/catalogService";

/** POST /api/admin/products/bulk  { ids: [1,2], action: "show" | "hide" | "delete" } -> { action, affected, ids, missing } */
export const POST = handle(async (request) => {
  await requireAdmin(request);
  return json(await bulkProducts(await readJson(request, productBulk)));
});
