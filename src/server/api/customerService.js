import { ApiError, paged } from "../http";
import { publicUser } from "../auth/service";
import { UniqueViolation, userRepo } from "../repos/users";
import { orderRepo } from "../repos/orders";
import { ownsOrder } from "./orderService";

/*
 * Customers (admin view). A customer is either a registered account or someone who ordered as a guest.
 * The list is built from orders (grouped by mobile number) plus registered accounts that have not ordered yet.
 * Only registered accounts can be opened, edited or deleted (their id is the user id).
 */
export async function listCustomers(q) {
  const [stats, users] = await Promise.all([orderRepo.statsByPhone(), userRepo.list()]);
  const byPhone = new Map(stats.map((s) => [s.phone, { id: `phone:${s.phone}`, name: s.customer, phone: s.phone, email: s.email || "", registered: false, orders: s.orders, spent: s.spent, lastOrderAt: s.last }]));
  for (const u of users) {
    const c = byPhone.get(u.phone) || { orders: 0, spent: 0, lastOrderAt: null };
    byPhone.set(u.phone, { ...c, id: u.id, name: u.name, phone: u.phone, email: u.email, registered: true });
  }

  let rows = [...byPhone.values()];
  if (q.q) { const s = q.q.toLowerCase(); rows = rows.filter((c) => `${c.name} ${c.phone} ${c.email}`.toLowerCase().includes(s)); }
  rows.sort((a, b) => b.spent - a.spent || a.name.localeCompare(b.name));
  const page = q.page || 1, limit = q.limit || 20;
  return paged(rows.slice((page - 1) * limit, page * limit), rows.length, { page, limit });
}

async function mustGetUser(id) {
  const u = await userRepo.findById(id);
  if (!u) throw new ApiError(404, "NOT_FOUND", "Customer not found.");
  return u;
}

export async function getCustomer(id) {
  const u = await mustGetUser(id);
  const orders = (await orderRepo.all()).filter((o) => ownsOrder(o, { user: u })).sort((a, b) => +new Date(b.date) - +new Date(a.date));
  return { customer: publicUser(u), orders };
}

export async function updateCustomer(id, patch) {
  await mustGetUser(id);
  try {
    return publicUser(await userRepo.update(id, patch));
  } catch (e) {
    if (e instanceof UniqueViolation) {
      const msg = e.field === "email" ? "This email is used by another account." : "This mobile number is used by another account.";
      throw new ApiError(409, e.field === "email" ? "EMAIL_TAKEN" : "PHONE_TAKEN", msg, { fields: { [e.field]: msg } });
    }
    throw e;
  }
}

/** Deletes the account (the person is signed out). Their past orders stay in the order book. */
export async function deleteCustomer(id) {
  await mustGetUser(id);
  await userRepo.remove(id);
}
