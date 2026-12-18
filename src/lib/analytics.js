/* Pure functions that turn the orders list into dashboard numbers. */
export const DAY = 864e5;
export const STATUS_ORDER = ["New", "Processing", "Delivered", "Cancelled"];

const dayKey = (d) => new Date(d).toISOString().slice(0, 10);
const label = (k) => new Date(k + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
export const counted = (orders) => orders.filter((o) => o.status !== "Cancelled");

/** "Today" for the dashboard = day of the newest order, so seeded demo data never goes stale. */
export function anchorDate(orders) {
  const t = orders.reduce((m, o) => Math.max(m, +new Date(o.date)), 0);
  return new Date(dayKey(t || Date.now()) + "T23:59:59Z");
}

/** Orders in the last `days` days (ending at anchor). days=0 → everything. */
export function inRange(orders, days, anchor, offset = 0) {
  if (!days) return orders;
  const end = +anchor - offset * days * DAY, start = end - days * DAY;
  return orders.filter((o) => +new Date(o.date) > start && +new Date(o.date) <= end);
}

export function summarize(orders) {
  const ok = counted(orders);
  const revenue = ok.reduce((s, o) => s + o.total, 0);
  return {
    revenue, orders: orders.length, aov: ok.length ? Math.round(revenue / ok.length) : 0,
    pending: orders.filter((o) => o.status === "New" || o.status === "Processing").length,
  };
}

/** % change vs the previous period of the same length (null when not comparable). */
export const pctChange = (cur, prev) => (prev > 0 ? Math.round(((cur - prev) / prev) * 100) : null);

/** One row per day (zero-filled) for the revenue chart. */
export function dailySeries(orders, days, anchor) {
  const ok = counted(orders);
  const span = days || Math.max(1, Math.ceil((+anchor - Math.min(...ok.map((o) => +new Date(o.date)), +anchor)) / DAY));
  const map = {};
  for (let i = span - 1; i >= 0; i--) map[dayKey(+anchor - i * DAY)] = { revenue: 0, orders: 0 };
  ok.forEach((o) => { const r = map[dayKey(o.date)]; if (r) { r.revenue += o.total; r.orders += 1; } });
  return Object.entries(map).map(([k, v]) => ({ key: k, day: label(k), ...v }));
}

export const byStatus = (orders) => STATUS_ORDER.map((s) => ({ status: s, count: orders.filter((o) => o.status === s).length }));

export function salesByCategory(orders, products, categories) {
  const catOf = Object.fromEntries(products.map((p) => [p.id, p.cat]));
  const sums = {};
  counted(orders).forEach((o) => o.items.forEach((i) => { const c = catOf[i.id]; if (c) sums[c] = (sums[c] || 0) + i.price * i.qty; }));
  return categories.map((c) => ({ name: c.name, revenue: sums[c.id] || 0 })).filter((r) => r.revenue > 0).sort((a, b) => b.revenue - a.revenue);
}

export function topProducts(orders, n = 6) {
  const sums = {};
  counted(orders).forEach((o) => o.items.forEach((i) => {
    const r = (sums[i.id] ||= { name: i.name, revenue: 0, qty: 0 });
    r.revenue += i.price * i.qty; r.qty += i.qty;
  }));
  return Object.values(sums).sort((a, b) => b.revenue - a.revenue).slice(0, n);
}

export function customersFrom(orders) {
  const m = {};
  orders.forEach((o) => {
    const c = (m[o.phone] ||= { phone: o.phone, name: o.customer, email: o.email || "", orders: 0, spent: 0, last: o.date });
    c.orders += 1;
    if (o.status !== "Cancelled") c.spent += o.total;
    if (+new Date(o.date) >= +new Date(c.last)) { c.last = o.date; c.name = o.customer; if (o.email) c.email = o.email; }
  });
  return Object.values(m).sort((a, b) => b.spent - a.spent);
}
