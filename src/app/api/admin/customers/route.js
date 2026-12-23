import { handle, json, readQuery } from "@/server/http";
import { requireAdmin } from "@/server/auth/guards";
import { listQuery } from "@/server/api/schemas";
import { listCustomers } from "@/server/api/customerService";

export const dynamic = "force-dynamic";

/** GET /api/admin/customers?q=&page=&limit= -> paged { id, name, phone, email, registered, orders, spent, lastOrderAt }, biggest spenders first */
export const GET = handle(async (request) => {
  await requireAdmin(request);
  return json(await listCustomers(readQuery(request, listQuery)));
});
