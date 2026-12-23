import { handle, json, readJson } from "@/server/http";
import { requireAdmin } from "@/server/auth/guards";
import { orderAdminUpdate } from "@/server/api/schemas";
import { adminDelete, adminGet, adminUpdate, publicOrder } from "@/server/api/orderService";

export const dynamic = "force-dynamic";

/** GET /api/admin/orders/:id -> { order } */
export const GET = handle(async (request, { params }) => {
  await requireAdmin(request);
  return json({ order: publicOrder(await adminGet((await params).id), { admin: true }) });
});

/**
 * PATCH /api/admin/orders/:id  { status?, paymentStatus?, notes? } -> { order }
 * Cancelling puts the stock back; un-cancelling takes it again (409 if there is not enough).
 */
export const PATCH = handle(async (request, { params }) => {
  await requireAdmin(request);
  const order = await adminUpdate((await params).id, await readJson(request, orderAdminUpdate));
  return json({ order: publicOrder(order, { admin: true }) });
});

/** DELETE /api/admin/orders/:id -> { ok } */
export const DELETE = handle(async (request, { params }) => {
  await requireAdmin(request);
  await adminDelete((await params).id);
  return json({ ok: true });
});
