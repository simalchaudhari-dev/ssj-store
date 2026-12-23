import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { isDemo } from "../config";
import { ApiError, paged } from "../http";
import { hit } from "../auth/rateLimit";
import { productRepo } from "../repos/catalog";
import { settingsRepo } from "../repos/content";
import { orderRepo } from "../repos/orders";

/*
 * Orders. The server never trusts prices or totals from the browser: it re-reads every product, checks stock,
 * works out the delivery fee, and stores a snapshot of what was bought.
 * No payment details are ever accepted or stored, only the chosen method and its status.
 */
const ONLINE = ["upi", "card", "netbanking"];
const METHOD_LABEL = { upi: "UPI", card: "Credit / Debit card", netbanking: "Net banking", cod: "Cash on delivery", showroom: "Pay at showroom" };

const notFound = () => new ApiError(404, "NOT_FOUND", "Order not found.");

/** Fields a customer may see. `admin` also gets userId and the seed flag. */
export function publicOrder(o, { admin = false } = {}) {
  const { accessToken, seed, userId, ...rest } = o;
  return admin ? { ...rest, userId: userId || null, demoData: !!seed } : rest;
}

export const deliveryFee = (delivery, subtotal, settings) =>
  delivery === "home" && subtotal < settings.freeDeliveryAbove ? settings.deliveryFee : 0;

/** Price the cart from the catalogue. Returns lines + a list of problems (unknown / hidden product, not enough stock). */
async function price(items) {
  const products = await productRepo.getMany(items.map((i) => i.productId));
  const byId = new Map(products.map((p) => [p.id, p]));
  const lines = [], issues = [];
  for (const it of items) {
    const p = byId.get(it.productId);
    if (!p || p.active === false) { issues.push({ productId: it.productId, code: "UNAVAILABLE", message: "This product is no longer available." }); continue; }
    if (it.qty > p.stock) issues.push({ productId: p.id, code: "INSUFFICIENT_STOCK", message: p.stock === 0 ? `${p.name} is out of stock.` : `Only ${p.stock} of ${p.name} left.`, available: p.stock });
    lines.push({ productId: p.id, productUuid: p.uuid, name: p.name, price: p.price, unit: p.unit, image: p.image, qty: it.qty, amount: p.price * it.qty });
  }
  return { lines, issues };
}

/** Priced summary for the checkout page. Never changes any data. */
export async function quote({ items, delivery }) {
  const settings = await settingsRepo.get();
  const { lines, issues } = await price(items);
  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const fee = deliveryFee(delivery, subtotal, settings);
  return { lines, subtotal, deliveryFee: fee, total: subtotal + fee, freeDeliveryAbove: settings.freeDeliveryAbove, acceptOrders: settings.acceptOrders !== false, issues, canOrder: issues.length === 0 && settings.acceptOrders !== false };
}

export async function createOrder(input, { user, ip }) {
  const r = hit(`order:${ip}`, { max: 10, windowMs: 60_000 });
  if (!r.ok) throw new ApiError(429, "TOO_MANY_REQUESTS", `Too many orders from this connection. Try again in ${r.retryAfter}s.`, { headers: { "Retry-After": String(r.retryAfter) } });

  const settings = await settingsRepo.get();
  if (settings.acceptOrders === false) throw new ApiError(503, "ORDERS_PAUSED", "The store is not taking online orders right now. Please call us or try again later.");
  const { lines, issues } = await price(input.items);
  if (issues.length) throw new ApiError(409, "CART_PROBLEM", "Some items in your cart cannot be ordered. Please review your cart.", { fields: undefined, details: issues });

  // take the stock; if anything fails half-way, give back what was taken
  const taken = [];
  for (const l of lines) {
    if (!(await productRepo.adjustStock(l.productId, -l.qty))) {
      for (const t of taken) await productRepo.adjustStock(t.productId, t.qty);
      throw new ApiError(409, "CART_PROBLEM", "Stock changed while you were ordering. Please review your cart.", { details: [{ productId: l.productId, code: "INSUFFICIENT_STOCK", message: `Not enough stock for ${l.name}.` }] });
    }
    taken.push(l);
  }

  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const fee = deliveryFee(input.delivery, subtotal, settings);
  const a = input.address;
  const online = ONLINE.includes(input.payment);
  const accessToken = user ? "" : randomBytes(18).toString("base64url");
  // only a hash of the guest token is stored; the token itself is shown to the guest once

  const order = await orderRepo.create({
    id: await orderRepo.nextId(),
    userId: user?.id || "",
    accessToken: accessToken ? hashToken(accessToken) : "",
    date: new Date().toISOString(),
    customer: input.customer.name, phone: input.customer.phone, email: input.customer.email || "",
    address: input.delivery === "pickup" ? "Pickup from showroom" : [a.address, a.city, a.pincode].join(", "),
    notes: input.notes || "",
    delivery: input.delivery, deliveryFee: fee,
    payment: METHOD_LABEL[input.payment],
    // No payment gateway yet: in demo mode online payments count as paid, otherwise they wait for confirmation.
    paymentStatus: online ? (isDemo() ? "Paid (demo)" : "Pending online payment") : input.payment === "cod" ? "Pay on delivery" : "Pay at showroom",
    items: lines.map((l) => ({ id: l.productId, uuid: l.productUuid, name: l.name, price: l.price, qty: l.qty })),
    subtotal, total: subtotal + fee, status: "New",
  });
  return { order, accessToken };
}

/* ------------------------------------------------------------------ access */

const hashToken = (t) => createHash("sha256").update(String(t)).digest("hex");
const sameToken = (stored, given) => {
  if (!stored || !given) return false;
  const a = Buffer.from(stored), b = Buffer.from(hashToken(given));
  return a.length === b.length && timingSafeEqual(a, b);
};

/** Owner = placed while logged in, or (demo history only) same mobile number. A guest needs the token from checkout. */
export function ownsOrder(order, { user, token }) {
  if (token && sameToken(order.accessToken, token)) return true;
  return !!user && (order.userId === user.id || (!!order.seed && order.phone === user.phone));
}

export async function getOrderFor(id, who) {
  const o = await orderRepo.get(id);
  if (!o || !ownsOrder(o, who)) throw notFound(); // 404, not 403: do not reveal that the order exists
  return o;
}

export async function listMine(user, q) {
  const page = q.page || 1, limit = q.limit || 20;
  const { items, total } = await orderRepo.list({ owner: { userId: user.id, phone: user.phone }, status: q.status, page, limit, sort: "-date" });
  return paged(items, total, { page, limit });
}

/* ------------------------------------------------------- status and stock */

/** Cancelling puts the stock back, un-cancelling takes it again. Demo history orders never touched stock, so they are skipped. */
async function applyStatus(order, status) {
  if (order.status === status) return;
  const toggled = (order.status === "Cancelled") !== (status === "Cancelled");
  if (toggled && !order.seed) {
    const sign = status === "Cancelled" ? 1 : -1;
    const done = [];
    for (const it of order.items) {
      if (!(await productRepo.get(it.id))) continue; // product was deleted since
      if (!(await productRepo.adjustStock(it.id, sign * it.qty))) {
        for (const d of done) await productRepo.adjustStock(d.id, -sign * d.qty);
        throw new ApiError(409, "INSUFFICIENT_STOCK", `Not enough stock of ${it.name} to reopen this order.`);
      }
      done.push(it);
    }
  }
}

/** Customer cancel: only while the shop has not started on it (status New). */
export async function cancelByCustomer(id, who) {
  const o = await getOrderFor(id, who);
  if (o.status === "Cancelled") return o;
  if (o.status !== "New") throw new ApiError(409, "CANNOT_CANCEL", "This order is already being processed. Please call the shop to cancel it.");
  await applyStatus(o, "Cancelled");
  return orderRepo.update(id, { status: "Cancelled" });
}

/* ------------------------------------------------------------------- admin */

export async function adminList(q) {
  const page = q.page || 1, limit = q.limit || 20;
  const { items, total } = await orderRepo.list({ status: q.status, payment: q.payment, search: q.q, from: q.from, to: q.to, sort: q.sort, page, limit });
  return paged(items, total, { page, limit });
}

export async function adminGet(id) {
  const o = await orderRepo.get(id);
  if (!o) throw notFound();
  return o;
}

export async function adminUpdate(id, patch) {
  const o = await adminGet(id);
  if (patch.status) await applyStatus(o, patch.status);
  return orderRepo.update(id, patch);
}

export async function adminDelete(id) {
  if (!(await orderRepo.remove(id))) throw notFound();
}
