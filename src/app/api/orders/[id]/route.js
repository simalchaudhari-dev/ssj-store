import { handle, json } from "@/server/http";
import { optionalUser } from "@/server/auth/guards";
import { getOrderFor, publicOrder } from "@/server/api/orderService";

export const dynamic = "force-dynamic";

/** GET /api/orders/:id  (logged-in owner, or a guest with ?token= / x-order-token) -> { order }. 404 for everyone else. */
export const GET = handle(async (request, { params }) => {
  const { id } = await params;
  const token = request.nextUrl.searchParams.get("token") || request.headers.get("x-order-token") || "";
  const order = await getOrderFor(id, { user: await optionalUser(request), token });
  return json({ order: publicOrder(order) });
});
