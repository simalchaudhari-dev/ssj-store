import { randomUUID } from "node:crypto";
import { copy, db } from "./db";

/*
 * CATALOGUE REPOSITORIES (categories + products).
 * Query objects are documented so a Prisma version can translate them to SQL:
 *   products.list({ search, cat, active, stock: "low" | "out", sort, page, limit }) -> { items, total }
 */

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "category";

export const categoryRepo = {
  async list() { return copy(db.categories); },
  async get(id) { return copy(db.categories.find((c) => c.id === id) || null); },
  async create({ name, icon }) {
    let id = slug(name), n = 2;
    while (db.categories.some((c) => c.id === id)) id = `${slug(name)}-${n++}`;
    const rec = { id, name, icon };
    db.categories.push(rec);
    return copy(rec);
  },
  async update(id, patch) {
    const c = db.categories.find((x) => x.id === id);
    if (!c) return null;
    Object.assign(c, patch);
    return copy(c);
  },
  async remove(id) {
    const i = db.categories.findIndex((c) => c.id === id);
    if (i < 0) return false;
    db.categories.splice(i, 1);
    return true;
  },
};

const SORTS = {
  newest: (a, b) => b.id - a.id,
  name: (a, b) => a.name.localeCompare(b.name),
  price: (a, b) => a.price - b.price,
  "-price": (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
  stock: (a, b) => a.stock - b.stock,
  featured: (a, b) => a.id - b.id,
};

export const productRepo = {
  async list({ search, cat, active, stock, sort = "featured", page = 1, limit = 20 } = {}) {
    let rows = db.products;
    if (cat) rows = rows.filter((p) => p.cat === cat);
    if (active !== undefined) rows = rows.filter((p) => (p.active !== false) === active);
    if (stock === "low") rows = rows.filter((p) => p.stock < 10);
    if (stock === "out") rows = rows.filter((p) => p.stock === 0);
    if (search) { const q = search.toLowerCase(); rows = rows.filter((p) => `${p.name} ${p.brand} ${p.desc}`.toLowerCase().includes(q)); }
    rows = [...rows].sort(SORTS[sort] || SORTS.featured);
    return { items: copy(rows.slice((page - 1) * limit, page * limit)), total: rows.length };
  },
  async all() { return copy(db.products); },
  async get(id) { return copy(db.products.find((p) => p.id === id) || null); },
  async getByUuid(uuid) { return copy(db.products.find((p) => p.uuid === uuid) || null); },
  async getMany(ids) { return copy(db.products.filter((p) => ids.includes(p.id))); },
  async create(data) {
    const rec = { rating: 4.5, active: true, ...data, uuid: randomUUID(), id: Math.max(0, ...db.products.map((p) => p.id)) + 1 };
    db.products.push(rec);
    return copy(rec);
  },
  async update(id, patch) {
    const p = db.products.find((x) => x.id === id);
    if (!p) return null;
    Object.assign(p, patch);
    return copy(p);
  },
  async remove(id) {
    const i = db.products.findIndex((p) => p.id === id);
    if (i < 0) return false;
    db.products.splice(i, 1);
    return true;
  },
  async visibleCounts() {
    const out = {};
    for (const p of db.products) if (p.active !== false) out[p.cat] = (out[p.cat] || 0) + 1;
    return out;
  },
  async countByCategory(catId) { return db.products.filter((p) => p.cat === catId).length; },
  /** Atomic in memory. With Postgres use `UPDATE ... SET stock = stock + $delta WHERE id = $id AND stock + $delta >= 0`. */
  async adjustStock(id, delta) {
    const p = db.products.find((x) => x.id === id);
    if (!p || p.stock + delta < 0) return false;
    p.stock += delta;
    return true;
  },
};
