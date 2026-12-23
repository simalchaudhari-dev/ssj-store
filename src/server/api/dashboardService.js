import { anchorDate, byStatus, dailySeries, inRange, pctChange, salesByCategory, summarize, topProducts } from "@/lib/analytics";
import { categoryRepo, productRepo } from "../repos/catalog";
import { orderRepo } from "../repos/orders";

/** Admin dashboard numbers for the last 7 / 30 days or all time (same maths as the dashboard screen). */
export async function dashboard(range = "30") {
  const [orders, products, categories] = await Promise.all([orderRepo.all(), productRepo.all(), categoryRepo.list()]);
  const days = range === "all" ? 0 : Number(range);
  const anchor = anchorDate(orders);
  const cur = inRange(orders, days, anchor);
  const now = summarize(cur);
  const prev = days ? summarize(inRange(orders, days, anchor, 1)) : null;

  return {
    range,
    asOf: anchor.toISOString(),
    summary: { revenue: now.revenue, orders: now.orders, averageOrderValue: now.aov, pendingOrders: now.pending },
    change: prev ? { revenuePct: pctChange(now.revenue, prev.revenue), ordersPct: pctChange(now.orders, prev.orders) } : null,
    revenueByDay: dailySeries(cur, days, anchor),
    ordersByStatus: byStatus(cur),
    salesByCategory: salesByCategory(cur, products, categories),
    topProducts: topProducts(cur, 6),
    lowStock: products.filter((p) => p.stock < 10).sort((a, b) => a.stock - b.stock).map(({ id, name, stock }) => ({ id, name, stock })),
    recentOrders: [...orders].sort((a, b) => +new Date(b.date) - +new Date(a.date)).slice(0, 6),
    totals: { products: products.length, categories: categories.length, orders: orders.length },
  };
}
