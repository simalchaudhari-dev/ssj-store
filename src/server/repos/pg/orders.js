import { blindIndex, decryptFields, encrypt } from "../../crypto";
import { iso, query, transaction, utc } from "./pool";

/*
 * ORDER REPOSITORY on Postgres: same functions and record shape as ../memory/orders.js.
 * An order row + its OrderItem rows (a snapshot of name / price / qty). `accessToken` holds the SHA-256 hash of the guest token.
 * Customer details (customer, phone, email, address, notes) are encrypted in the table and decrypted here (see ../../crypto.js);
 * "same mobile number" matching uses the phoneHash blind index. Searching therefore happens after decrypting (small table).
 */
const PII = ["customer", "phone", "email", "address", "notes"];
const plain = (o) => decryptFields(o, PII);
const OCOLS = `id, "userId", "accessTokenHash", "createdAt", customer, phone, email, address, notes, delivery,
  "deliveryFee"::float8 AS "deliveryFee", payment, "paymentStatus", subtotal::float8 AS subtotal, total::float8 AS total, status, "demoData"`;

const shape = (o, items = []) => ({
  id: o.id, userId: o.userId || "", accessToken: o.accessTokenHash || "", date: iso(o.createdAt),
  customer: o.customer, phone: o.phone, email: o.email, address: o.address, notes: o.notes,
  delivery: o.delivery, deliveryFee: o.deliveryFee, payment: o.payment, paymentStatus: o.paymentStatus,
  items: items.map((i) => ({ id: i.productId, uuid: i.productUuid || null, name: i.name, price: i.price, qty: i.qty })),
  subtotal: o.subtotal, total: o.total, status: o.status, seed: !!o.demoData,
});

async function withItems(rows) {
  if (!rows.length) return [];
  const r = await query(`SELECT "orderId", "productId", "productUuid", name, price::float8 AS price, qty FROM "OrderItem" WHERE "orderId" = ANY($1::text[]) ORDER BY id`, [rows.map((o) => o.id)]);
  const by = new Map();
  for (const i of r.rows) (by.get(i.orderId) || by.set(i.orderId, []).get(i.orderId)).push(i);
  return rows.map((o) => shape(o, by.get(o.id) || []));
}

const SORT = { "-date": `"createdAt" DESC, id DESC`, date: `"createdAt" ASC, id ASC`, "-total": "total DESC", total: "total ASC" };

export const orderRepo = {
  /** owner: { userId, phone } = "my orders": placed while logged in, or sample history with the same mobile number. */
  async list({ status, payment, search, userId, from, to, sort = "-date", page = 1, limit = 20, owner } = {}) {
    const where = [], vals = [];
    const push = (v) => { vals.push(v); return `$${vals.length}`; };
    if (status) where.push(`status = ${push(status)}::"OrderStatus"`);
    if (payment === "paid") where.push(`"paymentStatus" LIKE 'Paid%'`);
    if (payment === "unpaid") where.push(`"paymentStatus" NOT LIKE 'Paid%'`);
    if (userId) where.push(`"userId" = ${push(userId)}`);
    if (owner) where.push(`("userId" = ${push(owner.userId)} OR ("demoData" AND "phoneHash" = ${push(blindIndex(owner.phone))}))`);
    if (from) where.push(`"createdAt" >= ${utc(vals.push(from))}`);
    if (to) where.push(`"createdAt" <= ${utc(vals.push(to))}`);
    const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const order = SORT[sort] || SORT["-date"];
    const offset = (Number(page) - 1) * Number(limit);
    if (search) {
      // customer name / mobile are encrypted, so SQL cannot LIKE them: take the other filters' matches, decrypt, filter, then page.
      const s = String(search).toLowerCase();
      const all = (await query(`SELECT ${OCOLS} FROM "Order" ${clause} ORDER BY ${order}`, vals)).rows.map(plain)
        .filter((o) => `${o.id} ${o.customer} ${o.phone}`.toLowerCase().includes(s));
      return { items: await withItems(all.slice(offset, offset + Number(limit))), total: all.length };
    }
    const total = (await query(`SELECT count(*)::int AS n FROM "Order" ${clause}`, vals)).rows[0].n;
    const rows = (await query(`SELECT ${OCOLS} FROM "Order" ${clause} ORDER BY ${order} LIMIT ${Number(limit)} OFFSET ${offset}`, vals)).rows.map(plain);
    return { items: await withItems(rows), total };
  },

  /** One row per mobile number: order count, money spent (cancelled orders excluded), last order, and the name / email from the latest order. */
  async statsByPhone() {
    const r = await query(
      `SELECT (array_agg(phone ORDER BY "createdAt" DESC))[1] AS phone, count(*)::int AS orders,
              COALESCE(sum(total) FILTER (WHERE status <> 'Cancelled'), 0)::float8 AS spent,
              max("createdAt") AS last,
              (array_agg(customer ORDER BY "createdAt" DESC))[1] AS customer,
              (array_agg(NULLIF(email, '') ORDER BY "createdAt" DESC))[1] AS email
         FROM "Order" GROUP BY COALESCE("phoneHash", phone)`,
    );
    return r.rows.map((x) => ({ ...decryptFields(x, ["phone", "customer", "email"]), last: iso(x.last) }));
  },

  async all() { return withItems((await query(`SELECT ${OCOLS} FROM "Order" ORDER BY "createdAt" DESC, id DESC`)).rows.map(plain)); },

  async get(id) { return (await withItems((await query(`SELECT ${OCOLS} FROM "Order" WHERE id = $1`, [id])).rows.map(plain)))[0] || null; },

  /** "JSS1001", "JSS1002" ... one atomic counter update, so two orders never get the same number. */
  async nextId() {
    const r = await query(`INSERT INTO "Counter" (key, value) VALUES ('order', 1001) ON CONFLICT (key) DO UPDATE SET value = "Counter".value + 1 RETURNING value`);
    return "JSS" + r.rows[0].value;
  },

  async create(o) {
    await transaction(async (c) => {
      await c.query(
        `INSERT INTO "Order" (id, "userId", "accessTokenHash", "createdAt", customer, phone, "phoneHash", email, address, notes, delivery, "deliveryFee", payment, "paymentStatus", subtotal, total, status, "demoData")
         VALUES ($1,$2,$3, ${utc(4)}, $5,$6,$18,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16::"OrderStatus",$17)`,
        [o.id, o.userId || null, o.accessToken || null, o.date, encrypt(o.customer), encrypt(o.phone), encrypt(o.email || ""), encrypt(o.address), encrypt(o.notes || ""), o.delivery, o.deliveryFee, o.payment, o.paymentStatus, o.subtotal, o.total, o.status || "New", !!o.seed, blindIndex(o.phone)],
      );
      for (const i of o.items) {
        await c.query(`INSERT INTO "OrderItem" ("orderId", "productId", "productUuid", name, price, qty) VALUES ($1,$2,$3,$4,$5,$6)`, [o.id, i.id, i.uuid || null, i.name, i.price, i.qty]);
      }
    });
    return this.get(o.id);
  },

  async update(id, patch) {
    const sets = [], vals = [id];
    if (patch.status !== undefined) { vals.push(patch.status); sets.push(`status = $${vals.length}::"OrderStatus"`); }
    if (patch.paymentStatus !== undefined) { vals.push(patch.paymentStatus); sets.push(`"paymentStatus" = $${vals.length}`); }
    if (patch.notes !== undefined) { vals.push(encrypt(patch.notes)); sets.push(`notes = $${vals.length}`); }
    if (sets.length && !(await query(`UPDATE "Order" SET ${sets.join(", ")} WHERE id = $1`, vals)).rowCount) return null;
    return this.get(id);
  },

  async remove(id) { return (await query(`DELETE FROM "Order" WHERE id = $1`, [id])).rowCount > 0; },
};
