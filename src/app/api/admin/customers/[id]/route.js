import { handle, json, readJson } from "@/server/http";
import { requireAdmin } from "@/server/auth/guards";
import { customerUpdate } from "@/server/api/schemas";
import { deleteCustomer, getCustomer, updateCustomer } from "@/server/api/customerService";
import { publicOrder } from "@/server/api/orderService";

export const dynamic = "force-dynamic";

/** GET /api/admin/customers/:userId -> { customer, orders }   (registered accounts only) */
export const GET = handle(async (request, { params }) => {
  await requireAdmin(request);
  const { customer, orders } = await getCustomer((await params).id);
  return json({ customer, orders: orders.map((o) => publicOrder(o, { admin: true })) });
});

/** PATCH /api/admin/customers/:userId  any of { name, email, phone, address, city, pincode } -> { customer } */
export const PATCH = handle(async (request, { params }) => {
  await requireAdmin(request);
  return json({ customer: await updateCustomer((await params).id, await readJson(request, customerUpdate)) });
});

/** DELETE /api/admin/customers/:userId -> { ok }   deletes the account and signs them out; their orders stay */
export const DELETE = handle(async (request, { params }) => {
  await requireAdmin(request);
  await deleteCustomer((await params).id);
  return json({ ok: true });
});
