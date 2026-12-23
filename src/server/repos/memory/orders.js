import { copy, db } from "./db";

/*
 * ORDER REPOSITORY.
 *   orders.list({ status, payment: "paid" | "unpaid", search, userId, from, to, sort, page, limit }) -> { items, total }
 * An order stores a snapshot of what was bought (name, price, qty), so later product edits never change old orders.
 */
const isPaid = (o) => String(o.paymentStatus || "").startsWith("Paid");
const num = (id) => parseInt(String(id).replace(/\D/g, ""), 10) || 0;

export const orderRepo = {
  async list({ status, payment, search, userId, from, to, sort = "-date", page = 1, limit = 20, owner } = {}) {
    let rows = db.orders;
    if (status) rows = rows.filter((o) => o.status === status);
    if (payment) rows = rows.filter((o) => (payment === "paid") === isPaid(o));
    if (userId) rows = rows.filter((o) => o.userId === userId);
    if (owner) rows = rows.filter((o) => o.userId === owner.userId || (o.seed && o.phone === owner.phone));
    if (from) rows = rows.filter((o) => +new Date(o.date) >= +new Date(from));
    if (to) rows = rows.filter((o) => +new Date(o.date) <= +new Date(to));
    if (search) { const q = search.toLowerCase(); rows = rows.filter((o) => `${o.id} ${o.customer} ${o.phone}`.toLowerCase().includes(q)); }
    const by = { "-date": (a, b) => +new Date(b.date) - +new Date(a.date), date: (a, b) => +new Date(a.date) - +new Date(b.date), "-total": (a, b) => b.total - a.total, total: (a, b) => a.total - b.total };
    rows = [...rows].sort(by[sort] || by["-date"]);
    return { items: copy(rows.slice((page - 1) * limit, page * limit)), total: rows.length };
  },
  async statsByPhone() {
    const m = new Map();
    for (const o of [...db.orders].sort((a, b) => +new Date(a.date) - +new Date(b.date))) {
      const c = m.get(o.phone) || { phone: o.phone, orders: 0, spent: 0, last: o.date, customer: o.customer, email: "" };
      c.orders += 1;
      if (o.status !== "Cancelled") c.spent += o.total;
      c.last = o.date; c.customer = o.customer; if (o.email) c.email = o.email;
      m.set(o.phone, c);
    }
    return [...m.values()];
  },
  async all() { return copy(db.orders); },
  async get(id) { return copy(db.orders.find((o) => o.id === id) || null); },
  async nextId() { return "JSS" + (Math.max(1000, ...db.orders.map((o) => num(o.id))) + 1); },
  async create(order) { db.orders.push(order); return copy(order); },
  async update(id, patch) {
    const o = db.orders.find((x) => x.id === id);
    if (!o) return null;
    Object.assign(o, patch);
    return copy(o);
  },
  async remove(id) {
    const i = db.orders.findIndex((o) => o.id === id);
    if (i < 0) return false;
    db.orders.splice(i, 1);
    return true;
  },
};
