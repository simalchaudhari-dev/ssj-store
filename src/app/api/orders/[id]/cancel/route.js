import { handle, json } from "@/server/http";
import { optionalUser } from "@/server/auth/guards";
import { cancelByCustomer, publicOrder } from "@/server/api/orderService";

/** POST /api/orders/:id/cancel -> { order }. Only while the order is still "New"; the stock goes back. */
export const POST = handle(async (request, { params }) => {
  const { id } = await params;
  const token = request.nextUrl.searchParams.get("token") || request.headers.get("x-order-token") || "";
  const order = await cancelByCustomer(id, { user: await optionalUser(request), token });
  return json({ order: publicOrder(order) });
});
