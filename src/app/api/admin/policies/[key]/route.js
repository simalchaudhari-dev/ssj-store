import { handle, json, readJson } from "@/server/http";
import { requireAdmin } from "@/server/auth/guards";
import { policySave } from "@/server/api/schemas";
import { getPolicy, resetPolicy, savePolicy } from "@/server/api/contentService";

export const dynamic = "force-dynamic";

/** GET /api/admin/policies/:key -> { policy } */
export const GET = handle(async (request, { params }) => {
  await requireAdmin(request);
  return json({ policy: await getPolicy((await params).key) });
});

/** PUT /api/admin/policies/:key  { title, showNotice, sections: [{ id?, heading, body }] } -> { policy }  (replaces the page, stamps updatedAt) */
export const PUT = handle(async (request, { params }) => {
  await requireAdmin(request);
  return json({ policy: await savePolicy((await params).key, await readJson(request, policySave)) });
});

/** DELETE /api/admin/policies/:key -> { policy }  restores the original sample text */
export const DELETE = handle(async (request, { params }) => {
  await requireAdmin(request);
  return json({ policy: await resetPolicy((await params).key) });
});
