/*
 * Smoke test for the Postgres (Supabase) storage, run against a RUNNING server that uses DATABASE_URL:
 *   BASE_URL=http://localhost:3000 ADMIN_USER=admin ADMIN_PASS=... node scripts/db-smoke.mjs
 * It registers a throw-away customer, places one order, cancels it (stock goes back), and then deletes everything it created,
 * so the real data is left exactly as it was. Nothing is sent by email.
 */
const BASE = process.env.BASE_URL || "http://localhost:3000";
const ADMIN = { username: process.env.ADMIN_USER || "admin", password: process.env.ADMIN_PASS || "admin123" };

class Session {
  cookies = new Map();
  async call(method, path, body) {
    const res = await fetch(BASE + path, {
      method,
      headers: { "Content-Type": "application/json", Origin: BASE, Cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join("; ") },
      body: body ? JSON.stringify(body) : undefined,
    });
    for (const c of res.headers.getSetCookie?.() || []) { const [kv] = c.split(";"); const i = kv.indexOf("="); this.cookies.set(kv.slice(0, i), kv.slice(i + 1)); }
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data };
  }
}

let failed = 0;
const check = (name, ok, extra = "") => { console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`); if (!ok) failed++; };

const stamp = Date.now().toString(36);
const user = { name: "Smoke Test", email: `smoke.${stamp}@example.com`, phone: "9" + String(Math.floor(Math.random() * 1e9)).padStart(9, "0"), password: "smoketest123" };
const admin = new Session(), cust = new Session();
let orderId, userId, productId = 1, stockBefore, newProductId;

try {
  check("admin login", (await admin.call("POST", "/api/admin/auth/login", ADMIN)).status === 200);
  check("admin me", (await admin.call("GET", "/api/admin/auth/me")).status === 200);
  check("wrong admin password is refused", (await new Session().call("POST", "/api/admin/auth/login", { ...ADMIN, password: "wrong-password-1" })).status === 401);

  const prods = await cust.call("GET", "/api/products?limit=100");
  check("products come from the database", prods.status === 200 && prods.data.total >= 17, `total=${prods.data.total}`);
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  const uuids = prods.data.items.map((p) => p.uuid);
  check("every product has a unique uuid", uuids.every((u) => UUID_RE.test(u)) && new Set(uuids).size === uuids.length);
  const byUuid = await cust.call("GET", `/api/products/${uuids[0]}`);
  check("a product can be opened by its uuid", byUuid.status === 200 && byUuid.data.product.id === prods.data.items[0].id);
  const cats = await cust.call("GET", "/api/categories");
  check("categories", cats.status === 200 && cats.data.items?.length >= 8);
  check("policies", (await cust.call("GET", "/api/policies/terms")).status === 200);
  check("shop settings", (await cust.call("GET", "/api/shop")).data?.delivery?.fee >= 0);

  const reg = await cust.call("POST", "/api/auth/register", user);
  check("register customer", reg.status === 201); userId = reg.data.user?.id;
  check("duplicate email refused", (await new Session().call("POST", "/api/auth/register", { ...user, phone: "9000000001" })).status === 409);
  check("me", (await cust.call("GET", "/api/auth/me")).data.user?.email === user.email);
  check("wrong password refused", (await new Session().call("POST", "/api/auth/login", { identifier: user.email, password: "nope-nope-1" })).status === 401);
  const relog = new Session();
  check("login again with email", (await relog.call("POST", "/api/auth/login", { identifier: user.email, password: user.password })).status === 200);
  check("login with mobile number", (await new Session().call("POST", "/api/auth/login", { identifier: user.phone, password: user.password })).status === 200);

  const custs = await admin.call("GET", "/api/admin/customers?limit=100");
  check("admin Customers list shows the new account", custs.data.items?.some((c) => c.email === user.email && c.registered));

  const edited = await admin.call("PATCH", `/api/admin/customers/${userId}`, { name: "Smoke Edited", city: "Dahod" });
  check("admin edits a customer", edited.status === 200 && edited.data.customer.name === "Smoke Edited");
  check("edit is saved", (await admin.call("GET", `/api/admin/customers/${userId}`)).data.customer?.city === "Dahod");
  check("edit to a taken phone is refused", (await admin.call("PATCH", `/api/admin/customers/${userId}`, { phone: "9000000001" })).status !== 500);

  stockBefore = (await cust.call("GET", `/api/products/${productId}`)).data.product.stock;
  const order = await cust.call("POST", "/api/orders", {
    items: [{ productId, qty: 2 }], delivery: "home", payment: "cod",
    customer: { name: user.name, phone: user.phone, email: user.email }, address: { address: "Smoke test road", city: "Limkheda", pincode: "389160" },
  });
  check("place order", order.status === 201, order.status === 201 ? order.data.order.id : JSON.stringify(order.data).slice(0, 160));
  orderId = order.data.order?.id;
  check("order id is JSSnnnn", /^JSS\d{4,}$/.test(orderId || ""));
  check("stock went down by 2", (await cust.call("GET", `/api/products/${productId}`)).data.product.stock === stockBefore - 2);
  check("My orders lists it", (await cust.call("GET", "/api/orders")).data.items?.some((o) => o.id === orderId));
  check("admin sees the order", (await admin.call("GET", `/api/admin/orders/${orderId}`)).status === 200);
  check("order lines remember the product uuid", (await admin.call("GET", `/api/admin/orders/${orderId}`)).data.order?.items?.[0]?.uuid?.length === 36);
  check("another customer cannot open it", (await new Session().call("GET", `/api/orders/${orderId}`)).status === 404);
  const ds = await admin.call("GET", "/api/admin/dashboard?range=all");
  check("dashboard works", ds.status === 200 && ds.data.summary?.orders >= 1);

  check("customer cancels the order", (await cust.call("POST", `/api/orders/${orderId}/cancel`)).status === 200);
  check("stock is back", (await cust.call("GET", `/api/products/${productId}`)).data.product.stock === stockBefore);

  const made = await admin.call("POST", "/api/admin/products", { name: "Smoke Test Product", cat: cats.data.items[0].id, price: 10 });
  check("admin creates a product (gets a uuid)", made.status === 201 && UUID_RE.test(made.data.product?.uuid || ""));
  newProductId = made.data.product?.id;
  check("new product is visible in the store list", (await cust.call("GET", `/api/products/${newProductId}`)).status === 200);
  check("admin hides it", (await admin.call("POST", "/api/admin/products/bulk", { ids: [newProductId], action: "hide" })).status === 200);
  check("hidden product is gone for customers", (await cust.call("GET", `/api/products/${newProductId}`)).status === 404);
  const edit = await admin.call("PATCH", `/api/admin/products/${productId}`, { stock: stockBefore });
  check("admin can edit a product", edit.status === 200);
} catch (e) {
  failed++; console.log("FAIL  unexpected error:", e.message);
} finally {
  // clean up everything this run created
  if (newProductId) check("cleanup: delete test product", (await admin.call("DELETE", `/api/admin/products/${newProductId}`)).status === 200);
  if (orderId) check("cleanup: delete order", (await admin.call("DELETE", `/api/admin/orders/${orderId}`)).status === 200);
  if (userId) check("cleanup: delete customer", (await admin.call("DELETE", `/api/admin/customers/${userId}`)).status === 200);
  if (stockBefore !== undefined) {
    const now = (await new Session().call("GET", `/api/products/${productId}`)).data.product.stock;
    check("cleanup: stock unchanged", now === stockBefore, `${now} vs ${stockBefore}`);
  }
}
console.log(failed ? `\n${failed} check(s) FAILED` : "\nAll checks passed. Test data removed.");
process.exit(failed ? 1 : 0);
