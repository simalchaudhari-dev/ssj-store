import { handle, json, readQuery } from "@/server/http";
import { requireAdmin } from "@/server/auth/guards";
import { orderQuery } from "@/server/api/schemas";
import { adminList, publicOrder } from "@/server/api/orderService";

export const dynamic = "force-dynamic";

/** GET /api/admin/orders?q=&status=&payment=paid|unpaid&from=&to=&sort=-date|date|-total|total&page=&limit= -> paged list */
export const GET = handle(async (request) => {
  await requireAdmin(request);
  const res = await adminList(readQuery(request, orderQuery));
  return json({ ...res, items: res.items.map((o) => publicOrder(o, { admin: true })) });
});
