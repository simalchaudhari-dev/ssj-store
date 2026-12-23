import { NOW_UTC, query, setClause } from "./pool";

/* CATALOGUE on Postgres: same functions and record shapes as ../memory/catalog.js. Prices come back as numbers. */
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "category";

export const categoryRepo = {
  async list() { return (await query(`SELECT id, name, icon FROM "Category" ORDER BY "createdAt", id`)).rows; },
  async get(id) { return (await query(`SELECT id, name, icon FROM "Category" WHERE id = $1`, [id])).rows[0] || null; },
  async create({ name, icon }) {
    let id = slug(name), n = 2;
    while ((await query(`SELECT 1 FROM "Category" WHERE id = $1`, [id])).rowCount) id = `${slug(name)}-${n++}`;
    return (await query(`INSERT INTO "Category" (id, name, icon) VALUES ($1,$2,$3) RETURNING id, name, icon`, [id, name, icon || "box"])).rows[0];
  },
  async update(id, patch) {
    const { sets, values } = setClause(patch, { name: "name", icon: "icon" }, 2);
    if (!sets.length) return this.get(id);
    return (await query(`UPDATE "Category" SET ${sets.join(", ")} WHERE id = $1 RETURNING id, name, icon`, [id, ...values])).rows[0] || null;
  },
  async remove(id) { return (await query(`DELETE FROM "Category" WHERE id = $1`, [id])).rowCount > 0; },
};

const PCOLS = `id, uuid, name, "categoryId" AS cat, brand, price::float8 AS price, mrp::float8 AS mrp, unit, stock, image, "desc", active, rating`;
const PATCHABLE = { name: "name", cat: "categoryId", brand: "brand", price: "price", mrp: "mrp", unit: "unit", stock: "stock", image: "image", desc: "desc", active: "active", rating: "rating" };
const ORDER = {
  newest: "id DESC", name: "name ASC", price: "price ASC", "-price": "price DESC", rating: "rating DESC, id ASC", stock: "stock ASC, id ASC", featured: "id ASC",
};
const like = (s) => `%${String(s).replace(/[\\%_]/g, (c) => "\\" + c)}%`;

export const productRepo = {
  async list({ search, cat, active, stock, sort = "featured", page = 1, limit = 20 } = {}) {
    const where = [], vals = [];
    const add = (sql, v) => { vals.push(v); where.push(sql.replace("?", `$${vals.length}`)); };
    if (cat) add(`"categoryId" = ?`, cat);
    if (active !== undefined) add(`active = ?`, active);
    if (stock === "low") where.push("stock < 10");
    if (stock === "out") where.push("stock = 0");
    if (search) { vals.push(like(search)); const n = vals.length; where.push(`(name ILIKE $${n} OR brand ILIKE $${n} OR "desc" ILIKE $${n})`); }
    const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const total = (await query(`SELECT count(*)::int AS n FROM "Product" ${clause}`, vals)).rows[0].n;
    const items = (await query(
      `SELECT ${PCOLS} FROM "Product" ${clause} ORDER BY ${ORDER[sort] || ORDER.featured} LIMIT ${Number(limit)} OFFSET ${(Number(page) - 1) * Number(limit)}`, vals,
    )).rows;
    return { items, total };
  },
  async all() { return (await query(`SELECT ${PCOLS} FROM "Product" ORDER BY id`)).rows; },
  async get(id) { return (await query(`SELECT ${PCOLS} FROM "Product" WHERE id = $1`, [id])).rows[0] || null; },
  async getByUuid(uuid) { return (await query(`SELECT ${PCOLS} FROM "Product" WHERE uuid = $1`, [uuid])).rows[0] || null; },
  async getMany(ids) { return ids.length ? (await query(`SELECT ${PCOLS} FROM "Product" WHERE id = ANY($1::int[])`, [ids])).rows : []; },

  async create(d) {
    const r = await query(
      `INSERT INTO "Product" (name, "categoryId", brand, price, mrp, unit, stock, image, "desc", active, rating, "updatedAt")
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11, ${NOW_UTC}) RETURNING ${PCOLS}`,
      [d.name, d.cat, d.brand ?? "", d.price, d.mrp ?? d.price, d.unit ?? "piece", d.stock ?? 0, d.image ?? "/images/cement.jpg", d.desc ?? "", d.active ?? true, d.rating ?? 4.5],
    );
    return r.rows[0];
  },
  async update(id, patch) {
    const { sets, values } = setClause(patch, PATCHABLE, 2);
    if (!sets.length) return this.get(id);
    const r = await query(`UPDATE "Product" SET ${sets.join(", ")}, "updatedAt" = ${NOW_UTC} WHERE id = $1 RETURNING ${PCOLS}`, [id, ...values]);
    return r.rows[0] || null;
  },
  async remove(id) { return (await query(`DELETE FROM "Product" WHERE id = $1`, [id])).rowCount > 0; },
  /** { categoryId: number of visible products } in one grouped query */
  async visibleCounts() {
    const r = await query(`SELECT "categoryId" AS cat, count(*)::int AS n FROM "Product" WHERE active GROUP BY "categoryId"`);
    return Object.fromEntries(r.rows.map((x) => [x.cat, x.n]));
  },
  async countByCategory(catId) { return (await query(`SELECT count(*)::int AS n FROM "Product" WHERE "categoryId" = $1`, [catId])).rows[0].n; },

  /** One atomic UPDATE: never goes below zero, even with two orders at the same moment. */
  async adjustStock(id, delta) {
    return (await query(`UPDATE "Product" SET stock = stock + $2, "updatedAt" = ${NOW_UTC} WHERE id = $1 AND stock + $2 >= 0`, [id, delta])).rowCount > 0;
  },
};
