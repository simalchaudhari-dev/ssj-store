import { handle, json, readQuery } from "@/server/http";
import { requireAdmin } from "@/server/auth/guards";
import { dashboardQuery } from "@/server/api/schemas";
import { dashboard } from "@/server/api/dashboardService";

export const dynamic = "force-dynamic";

/** GET /api/admin/dashboard?range=7|30|all -> KPIs, revenue by day, orders by status, sales by category, top products, low stock, recent orders */
export const GET = handle(async (request) => {
  await requireAdmin(request);
  return json(await dashboard(readQuery(request, dashboardQuery).range));
});
