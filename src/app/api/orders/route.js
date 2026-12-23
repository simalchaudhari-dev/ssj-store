import { clientIp, handle, json, readJson, readQuery } from "@/server/http";
import { optionalUser, requireUser } from "@/server/auth/guards";
import { listQuery, orderCreate } from "@/server/api/schemas";
import { createOrder, listMine, publicOrder } from "@/server/api/orderService";

export const dynamic = "force-dynamic";

/** GET /api/orders -> { items, page, ... }  the logged-in customer's own orders, newest first */
export const GET = handle(async (request) => {
  const user = await requireUser(request);
  const res = await listMine(user, readQuery(request, listQuery));
  return json({ ...res, items: res.items.map((o) => publicOrder(o)) });
});

/**
 * POST /api/orders  { items: [{ productId, qty }], customer: { name, phone, email? }, delivery, address?, notes?, payment }
 *   -> 201 { order, accessToken? }
 * Works for guests and logged-in customers. Guests get an `accessToken` to view that order later
 * (GET /api/orders/:id?token=...). Stock is reduced here. 409 CART_PROBLEM lists items that cannot be ordered.
 */
export const POST = handle(async (request) => {
  const input = await readJson(request, orderCreate);
  const user = await optionalUser(request);
  const { order, accessToken } = await createOrder(input, { user, ip: clientIp(request) });
  return json({ order: publicOrder(order), ...(accessToken ? { accessToken } : {}) }, 201);
});
