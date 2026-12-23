/*
 * NOTE: start the test servers with explicit credentials (see docs/api/resources.md, "Running the tests").
 * The tests must not depend on your real .env or touch the real database: start the test servers with STORAGE=memory and demo server = DEMO_MODE=true ADMIN_USERNAME=admin ADMIN_PASSWORD=admin123;
 * strict server = DEMO_MODE=false and a too-short ADMIN_PASSWORD (admin "not configured").
 *
 * Integration tests for the catalogue / orders / customers / content APIs.
 *
 *   BASE_URL=http://localhost:3000 node --test scripts/test-api.mjs        (server in demo mode)
 *   STRICT_URL=http://localhost:3001 ...                                    (optional production-style server)
 *
 * Demo-mode server: `next dev`, or `DEMO_MODE=true SESSION_SECRET=<32+ chars> next start`.
 */
import { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import { STRICT, Client, adminClient, newPhone, registered, uid } from "./lib/client.mjs";

const OK = 200;
let admin;
before(async () => { admin = await adminClient(); });

/** Create a throw-away visible product through the admin API (own stock, so tests never disturb each other). */
async function makeProduct(over = {}) {
  const r = await admin.post("/api/admin/products", { name: `Test product ${uid()}`, cat: "pumps", price: 1000, stock: 10, ...over });
  assert.equal(r.status, 201, JSON.stringify(r.data));
  return r.data.product;
}
const stockOf = async (id) => (await admin.get(`/api/admin/products/${id}`)).data.product.stock;
const addr = { address: "Main road, near temple", city: "Limkheda", pincode: "389160" };
const buyer = () => ({ name: "Guest Buyer", phone: newPhone() });
const order = (items, over = {}) => ({ items, customer: buyer(), delivery: "home", address: addr, payment: "cod", ...over });

/* ----------------------------------------------------------------- public */

describe("shop info, categories, policies (public)", () => {
  it("GET /api/shop", async () => {
    const r = await new Client().get("/api/shop");
    assert.equal(r.status, OK);
    assert.match(r.data.name, /Joravarmal/);
    assert.equal(r.data.delivery.freeAbove, 5000);
    assert.ok(Array.isArray(r.data.phones) && r.data.phones.length >= 1);
  });
  it("categories list with product counts, and a single category", async () => {
    const c = new Client();
    const r = await c.get("/api/categories");
    assert.equal(r.status, OK);
    assert.ok(r.data.items.length >= 8);
    assert.ok(r.data.items.every((x) => typeof x.productCount === "number"));
    assert.equal((await c.get("/api/categories/pumps")).data.category.name, "Pumps");
    assert.equal((await c.get("/api/categories/nope")).status, 404);
  });
  it("policies: list, read, unknown key (including prototype names) is 404", async () => {
    const c = new Client();
    assert.equal((await c.get("/api/policies")).data.items.length, 2);
    const t = await c.get("/api/policies/terms");
    assert.equal(t.status, OK); assert.ok(t.data.policy.sections.length >= 10);
    assert.equal((await c.get("/api/policies/nope")).status, 404);
    assert.equal((await c.get("/api/policies/constructor")).status, 404);
    assert.equal((await c.get("/api/policies/__proto__")).status, 404);
  });
});

describe("products (public)", () => {
  it("lists, filters, sorts and paginates", async () => {
    const c = new Client();
    const all = await c.get("/api/products?limit=100");
    assert.equal(all.status, OK); assert.ok(all.data.total >= 17);
    assert.deepEqual(Object.keys(all.data).sort(), ["items", "limit", "page", "total", "totalPages"]);

    const pumps = await c.get("/api/products?cat=pumps&limit=100");
    assert.ok(pumps.data.items.length >= 4 && pumps.data.items.every((p) => p.cat === "pumps"));

    const search = await c.get("/api/products?q=honda");
    assert.ok(search.data.items.length >= 1 && search.data.items.every((p) => /honda/i.test(`${p.name} ${p.brand} ${p.desc}`)));

    const asc = (await c.get("/api/products?sort=price&limit=100")).data.items.map((p) => p.price);
    assert.deepEqual(asc, [...asc].sort((a, b) => a - b));
    const desc = (await c.get("/api/products?sort=-price&limit=100")).data.items.map((p) => p.price);
    assert.deepEqual(desc, [...desc].sort((a, b) => b - a));

    const p1 = await c.get("/api/products?limit=5&page=1"), p2 = await c.get("/api/products?limit=5&page=2");
    assert.equal(p1.data.items.length, 5);
    assert.notEqual(p1.data.items[0].id, p2.data.items[0].id);
  });
  it("rejects bad query values (422)", async () => {
    const c = new Client();
    assert.equal((await c.get("/api/products?sort=bogus")).status, 422);
    assert.equal((await c.get("/api/products?limit=1000")).status, 422);
    assert.equal((await c.get("/api/products?page=0")).status, 422);
  });
  it("single product; 404 for unknown and non-numeric ids", async () => {
    const c = new Client();
    assert.equal((await c.get("/api/products/1")).data.product.id, 1);
    assert.equal((await c.get("/api/products/999999")).status, 404);
    assert.equal((await c.get("/api/products/abc")).status, 404);
  });
});

/* ------------------------------------------------------------ authorisation */

describe("admin endpoints are closed to everyone else", () => {
  const endpoints = [
    ["GET", "/api/admin/dashboard"], ["GET", "/api/admin/categories"], ["POST", "/api/admin/categories", { name: "X" }],
    ["PATCH", "/api/admin/categories/pumps", { name: "Y" }], ["DELETE", "/api/admin/categories/pumps"],
    ["GET", "/api/admin/products"], ["POST", "/api/admin/products", { name: "Nope", cat: "pumps", price: 1 }],
    ["POST", "/api/admin/products/bulk", { ids: [1], action: "hide" }], ["GET", "/api/admin/products/1"], ["PATCH", "/api/admin/products/1", { stock: 1 }], ["DELETE", "/api/admin/products/1"],
    ["GET", "/api/admin/orders"], ["GET", "/api/admin/orders/JSS1001"], ["PATCH", "/api/admin/orders/JSS1001", { status: "New" }], ["DELETE", "/api/admin/orders/JSS1001"],
    ["GET", "/api/admin/customers"], ["GET", "/api/admin/customers/u_demo"], ["PATCH", "/api/admin/customers/u_demo", { name: "Hacked" }], ["DELETE", "/api/admin/customers/u_demo"],
    ["GET", "/api/admin/policies"], ["GET", "/api/admin/policies/terms"], ["PUT", "/api/admin/policies/terms", { title: "x", showNotice: true, sections: [{ heading: "a", body: "b" }] }], ["DELETE", "/api/admin/policies/terms"],
    ["GET", "/api/admin/settings"], ["PATCH", "/api/admin/settings", { deliveryFee: 0 }],
  ];
  it("every admin endpoint answers 401 to guests and to logged-in customers", async () => {
    const guest = new Client();
    const { c: customer } = await registered();
    for (const [m, p, b] of endpoints) {
      for (const [who, c] of [["guest", guest], ["customer", customer]]) {
        const r = await c.call(m, p, b);
        assert.equal(r.status, 401, `${who} ${m} ${p} should be 401, got ${r.status}`);
      }
    }
  });
});

/* ---------------------------------------------------------------- categories */

describe("admin categories CRUD", () => {
  it("create, read, rename, delete; empty / bad input rejected", async () => {
    const name = `Test Cat ${uid()}`;
    const created = await admin.post("/api/admin/categories", { name, icon: "tank" });
    assert.equal(created.status, 201);
    const id = created.data.category.id;
    assert.match(id, /^test-cat-/);

    const dup = await admin.post("/api/admin/categories", { name, icon: "tank" });
    assert.equal(dup.status, 201); assert.notEqual(dup.data.category.id, id, "same name gets a different id");
    assert.equal((await admin.get(`/api/admin/categories/${id}`)).data.category.icon, "tank");

    const patched = await admin.patch(`/api/admin/categories/${id}`, { name: `${name} renamed` });
    assert.equal(patched.data.category.name, `${name} renamed`);
    assert.equal(patched.data.category.icon, "tank", "icon not touched");

    assert.equal((await admin.post("/api/admin/categories", { name: "A" })).status, 422);
    assert.equal((await admin.post("/api/admin/categories", { name: "Fine name", icon: "rocket" })).status, 422);
    assert.equal((await admin.patch(`/api/admin/categories/${id}`, {})).status, 422);

    assert.equal((await admin.del(`/api/admin/categories/${id}`)).status, OK);
    assert.equal((await admin.del(`/api/admin/categories/${dup.data.category.id}`)).status, OK);
    assert.equal((await admin.get(`/api/admin/categories/${id}`)).status, 404);
    assert.equal((await admin.del(`/api/admin/categories/${id}`)).status, 404);
  });
  it("cannot delete a category that still has products (409)", async () => {
    const r = await admin.del("/api/admin/categories/pumps");
    assert.equal(r.status, 409); assert.equal(r.data.error.code, "CATEGORY_NOT_EMPTY");
  });
});

/* ------------------------------------------------------------------ products */

describe("admin products CRUD", () => {
  it("create applies defaults, validates, reads back", async () => {
    const p = await makeProduct({ price: 250 });
    assert.equal(p.mrp, 250); assert.equal(p.unit, "piece"); assert.equal(p.active, true); assert.equal(p.brand, "");
    assert.equal((await admin.get(`/api/admin/products/${p.id}`)).data.product.name, p.name);

    const bad = await admin.post("/api/admin/products", { name: "X", cat: "nope", price: -5, stock: 1.5, image: "javascript:alert(1)" });
    assert.equal(bad.status, 422);
    assert.deepEqual(Object.keys(bad.data.error.fields).sort(), ["image", "name", "price", "stock"]);
    const unknownCat = await admin.post("/api/admin/products", { name: "Valid name", cat: "nope", price: 5 });
    assert.equal(unknownCat.status, 422); assert.equal(unknownCat.data.error.code, "UNKNOWN_CATEGORY");
  });
  it("partial update changes only the sent fields; empty body is rejected", async () => {
    const p = await makeProduct({ brand: "Keep me", desc: "Keep this too" });
    const r = await admin.patch(`/api/admin/products/${p.id}`, { stock: 42, price: 1234.5 });
    assert.equal(r.status, OK);
    assert.equal(r.data.product.stock, 42); assert.equal(r.data.product.price, 1234.5);
    assert.equal(r.data.product.brand, "Keep me"); assert.equal(r.data.product.desc, "Keep this too");
    assert.equal((await admin.patch(`/api/admin/products/${p.id}`, {})).status, 422);
    assert.equal((await admin.patch(`/api/admin/products/${p.id}`, { cat: "nope" })).status, 422);
    assert.equal((await admin.patch("/api/admin/products/999999", { stock: 1 })).status, 404);
  });
  it("hidden products are invisible to the public but visible to admin", async () => {
    const p = await makeProduct();
    const c = new Client();
    assert.equal((await c.get(`/api/products/${p.id}`)).status, OK);
    await admin.patch(`/api/admin/products/${p.id}`, { active: false });
    assert.equal((await c.get(`/api/products/${p.id}`)).status, 404);
    assert.ok(!(await c.get("/api/products?limit=100")).data.items.some((x) => x.id === p.id));
    assert.equal((await admin.get(`/api/admin/products/${p.id}`)).status, OK);
    assert.ok((await admin.get("/api/admin/products?active=false&limit=100")).data.items.some((x) => x.id === p.id));
  });
  it("admin list: low / out of stock filters; sort; pagination", async () => {
    const low = await makeProduct({ stock: 3 }), out = await makeProduct({ stock: 0 });
    const lowList = (await admin.get("/api/admin/products?stock=low&limit=100")).data.items.map((x) => x.id);
    assert.ok(lowList.includes(low.id) && lowList.includes(out.id));
    const outList = (await admin.get("/api/admin/products?stock=out&limit=100")).data.items.map((x) => x.id);
    assert.ok(outList.includes(out.id) && !outList.includes(low.id));
    const byStock = (await admin.get("/api/admin/products?sort=stock&limit=100")).data.items.map((x) => x.stock);
    assert.deepEqual(byStock, [...byStock].sort((a, b) => a - b));
    assert.equal((await admin.get("/api/admin/products?limit=3&page=2")).data.items.length, 3);
  });
  it("delete, then 404", async () => {
    const p = await makeProduct();
    assert.equal((await admin.del(`/api/admin/products/${p.id}`)).status, OK);
    assert.equal((await admin.get(`/api/admin/products/${p.id}`)).status, 404);
    assert.equal((await admin.del(`/api/admin/products/${p.id}`)).status, 404);
  });
  it("bulk hide / show / delete, reporting unknown ids", async () => {
    const a = await makeProduct(), b = await makeProduct();
    const hide = await admin.post("/api/admin/products/bulk", { ids: [a.id, b.id, 999998], action: "hide" });
    assert.equal(hide.data.affected, 2); assert.deepEqual(hide.data.missing, [999998]);
    assert.equal((await new Client().get(`/api/products/${a.id}`)).status, 404);
    await admin.post("/api/admin/products/bulk", { ids: [a.id], action: "show" });
    assert.equal((await new Client().get(`/api/products/${a.id}`)).status, OK);
    assert.equal((await admin.post("/api/admin/products/bulk", { ids: [a.id, b.id], action: "delete" })).data.affected, 2);
    assert.equal((await admin.get(`/api/admin/products/${b.id}`)).status, 404);
    assert.equal((await admin.post("/api/admin/products/bulk", { ids: [], action: "hide" })).status, 422);
  });
});

/* ------------------------------------------------------------------- checkout */

describe("checkout quote", () => {
  it("prices from the catalogue, adds the delivery fee, waives it above the limit", async () => {
    const cheap = await makeProduct({ price: 400, stock: 100 });
    const c = new Client();
    const small = await c.post("/api/checkout/quote", { items: [{ productId: cheap.id, qty: 2 }], delivery: "home" });
    assert.equal(small.status, OK);
    assert.equal(small.data.subtotal, 800); assert.equal(small.data.deliveryFee, 150); assert.equal(small.data.total, 950); assert.equal(small.data.canOrder, true);
    const pickup = await c.post("/api/checkout/quote", { items: [{ productId: cheap.id, qty: 2 }], delivery: "pickup" });
    assert.equal(pickup.data.deliveryFee, 0);
    const big = await c.post("/api/checkout/quote", { items: [{ productId: cheap.id, qty: 13 }], delivery: "home" });
    assert.equal(big.data.subtotal, 5200); assert.equal(big.data.deliveryFee, 0);
  });
  it("reports unknown, hidden and out-of-stock items instead of failing", async () => {
    const p = await makeProduct({ stock: 2 });
    const r = await new Client().post("/api/checkout/quote", { items: [{ productId: p.id, qty: 5 }, { productId: 999999, qty: 1 }], delivery: "home" });
    assert.equal(r.status, OK); assert.equal(r.data.canOrder, false);
    const codes = r.data.issues.map((i) => i.code).sort();
    assert.deepEqual(codes, ["INSUFFICIENT_STOCK", "UNAVAILABLE"]);
  });
  it("validates the cart shape", async () => {
    const c = new Client();
    assert.equal((await c.post("/api/checkout/quote", { items: [], delivery: "home" })).status, 422);
    assert.equal((await c.post("/api/checkout/quote", { items: [{ productId: 1, qty: 0 }], delivery: "home" })).status, 422);
    assert.equal((await c.post("/api/checkout/quote", { items: [{ productId: 1, qty: 1 }, { productId: 1, qty: 2 }], delivery: "home" })).status, 422);
    assert.equal((await c.post("/api/checkout/quote", { items: [{ productId: 1, qty: 1 }], delivery: "drone" })).status, 422);
  });
});

/* --------------------------------------------------------------------- orders */

describe("customer orders", () => {
  it("guest checkout: takes stock, ignores client prices, returns a token that unlocks the order", async () => {
    const p = await makeProduct({ price: 600, stock: 5 });
    const c = new Client();
    const r = await c.post("/api/orders", order([{ productId: p.id, qty: 2, price: 1 }]));
    assert.equal(r.status, 201, JSON.stringify(r.data));
    assert.equal(r.data.order.subtotal, 1200, "price comes from the catalogue");
    assert.equal(r.data.order.deliveryFee, 150); assert.equal(r.data.order.total, 1350);
    assert.equal(r.data.order.status, "New"); assert.equal(r.data.order.paymentStatus, "Pay on delivery");
    assert.match(r.data.order.id, /^JSS\d+$/);
    assert.ok(r.data.accessToken);
    assert.ok(!JSON.stringify(r.data.order).includes(r.data.accessToken), "token is not inside the order");
    assert.equal(await stockOf(p.id), 3);

    const id = r.data.order.id, token = r.data.accessToken;
    assert.equal((await new Client().get(`/api/orders/${id}`)).status, 404, "no token = not found");
    assert.equal((await new Client().get(`/api/orders/${id}?token=wrong`)).status, 404);
    const seen = await new Client().get(`/api/orders/${id}?token=${token}`);
    assert.equal(seen.status, OK); assert.equal(seen.data.order.items[0].qty, 2);
    assert.equal((await new Client().get(`/api/orders/${id}`, { headers: { "x-order-token": token } })).status, OK);
  });
  it("refuses to oversell (409 CART_PROBLEM) and leaves stock untouched", async () => {
    const p = await makeProduct({ stock: 2 });
    const r = await new Client().post("/api/orders", order([{ productId: p.id, qty: 5 }]));
    assert.equal(r.status, 409); assert.equal(r.data.error.code, "CART_PROBLEM");
    assert.equal(r.data.error.details[0].code, "INSUFFICIENT_STOCK"); assert.equal(r.data.error.details[0].available, 2);
    assert.equal(await stockOf(p.id), 2);
    const hidden = await makeProduct();
    await admin.patch(`/api/admin/products/${hidden.id}`, { active: false });
    assert.equal((await new Client().post("/api/orders", order([{ productId: hidden.id, qty: 1 }]))).status, 409);
  });
  it("two items where the second fails puts the first one's stock back", async () => {
    const ok = await makeProduct({ stock: 5 }), short = await makeProduct({ stock: 1 });
    const r = await new Client().post("/api/orders", order([{ productId: ok.id, qty: 2 }, { productId: short.id, qty: 3 }]));
    assert.equal(r.status, 409);
    assert.equal(await stockOf(ok.id), 5); assert.equal(await stockOf(short.id), 1);
  });
  it("enforces delivery / payment combinations and required fields", async () => {
    const p = await makeProduct();
    const c = new Client();
    const item = [{ productId: p.id, qty: 1 }];
    assert.equal((await c.post("/api/orders", order(item, { delivery: "pickup", address: undefined, payment: "cod" }))).status, 422, "cod needs home delivery");
    assert.equal((await c.post("/api/orders", order(item, { payment: "showroom" }))).status, 422, "showroom needs pickup");
    assert.equal((await c.post("/api/orders", order(item, { address: undefined }))).status, 422, "home delivery needs an address");
    assert.equal((await c.post("/api/orders", order(item, { customer: { name: "A", phone: "123" } }))).status, 422);
    assert.equal((await c.post("/api/orders", order(item, { payment: "bitcoin" }))).status, 422);
    const pickup = await c.post("/api/orders", order(item, { delivery: "pickup", address: undefined, payment: "showroom" }));
    assert.equal(pickup.status, 201); assert.equal(pickup.data.order.deliveryFee, 0); assert.equal(pickup.data.order.address, "Pickup from showroom");
    assert.equal(pickup.data.order.paymentStatus, "Pay at showroom");
  });
  it("online payment in demo mode is recorded as paid (demo); no card data is accepted or stored", async () => {
    const p = await makeProduct();
    const r = await new Client().post("/api/orders", order([{ productId: p.id, qty: 1 }], { payment: "card", cardNumber: "4111111111111111", cvv: "123" }));
    assert.equal(r.status, 201);
    assert.equal(r.data.order.payment, "Credit / Debit card"); assert.equal(r.data.order.paymentStatus, "Paid (demo)");
    assert.ok(!JSON.stringify(r.data).includes("4111"));
  });
  it("logged-in orders belong to the account: list, read, and nobody else can see them", async () => {
    const p = await makeProduct();
    const { c: me } = await registered(), { c: other } = await registered();
    assert.equal((await new Client().get("/api/orders")).status, 401);
    const placed = await me.post("/api/orders", order([{ productId: p.id, qty: 1 }]));
    assert.equal(placed.status, 201); assert.equal(placed.data.accessToken, undefined, "logged-in customers do not need a token");
    const id = placed.data.order.id;
    const mine = await me.get("/api/orders");
    assert.ok(mine.data.items.some((o) => o.id === id));
    assert.equal((await me.get(`/api/orders/${id}`)).status, OK);
    assert.equal((await other.get(`/api/orders/${id}`)).status, 404);
    assert.ok(!(await other.get("/api/orders")).data.items.some((o) => o.id === id));
    assert.ok(!JSON.stringify(mine.data).includes("userId"), "internal fields stay hidden from customers");
  });
  it("the demo customer sees the demo order history", async () => {
    const c = new Client();
    await c.post("/api/auth/login", { identifier: "demo@jss.com", password: "demo1234" });
    const r = await c.get("/api/orders?limit=50");
    assert.equal(r.status, OK); assert.ok(r.data.total >= 1);
    assert.equal((await c.get(`/api/orders/${r.data.items[0].id}`)).status, OK);
  });
  it("customer can cancel while New (stock returns), not after processing starts", async () => {
    const p = await makeProduct({ stock: 5 });
    const c = new Client();
    const r = await c.post("/api/orders", order([{ productId: p.id, qty: 2 }]));
    const q = `?token=${r.data.accessToken}`, id = r.data.order.id;
    assert.equal(await stockOf(p.id), 3);
    const cancelled = await c.post(`/api/orders/${id}/cancel${q}`);
    assert.equal(cancelled.status, OK); assert.equal(cancelled.data.order.status, "Cancelled");
    assert.equal(await stockOf(p.id), 5);
    assert.equal((await c.post(`/api/orders/${id}/cancel${q}`)).data.order.status, "Cancelled", "cancelling twice is harmless");
    assert.equal(await stockOf(p.id), 5);

    const r2 = await c.post("/api/orders", order([{ productId: p.id, qty: 1 }]));
    await admin.patch(`/api/admin/orders/${r2.data.order.id}`, { status: "Processing" });
    const late = await c.post(`/api/orders/${r2.data.order.id}/cancel?token=${r2.data.accessToken}`);
    assert.equal(late.status, 409); assert.equal(late.data.error.code, "CANNOT_CANCEL");
    assert.equal((await new Client().post(`/api/orders/${id}/cancel`)).status, 404, "strangers cannot cancel");
  });
});

/* ------------------------------------------------------------- admin orders */

describe("admin orders", () => {
  it("lists with filters, search, sort and pagination; reads one", async () => {
    const all = await admin.get("/api/admin/orders?limit=100");
    assert.equal(all.status, OK); assert.ok(all.data.total >= 1);
    const first = all.data.items[0];
    assert.ok("userId" in first && "demoData" in first, "admin sees internal fields");
    assert.ok(!("accessToken" in first));
    const dates = all.data.items.map((o) => +new Date(o.date));
    assert.deepEqual(dates, [...dates].sort((a, b) => b - a), "newest first");

    const news = await admin.get("/api/admin/orders?status=New&limit=100");
    assert.ok(news.data.items.every((o) => o.status === "New"));
    const paid = await admin.get("/api/admin/orders?payment=paid&limit=100");
    assert.ok(paid.data.items.every((o) => o.paymentStatus.startsWith("Paid")));
    const unpaid = await admin.get("/api/admin/orders?payment=unpaid&limit=100");
    assert.ok(unpaid.data.items.every((o) => !o.paymentStatus.startsWith("Paid")));
    const found = await admin.get(`/api/admin/orders?q=${first.id}`);
    assert.ok(found.data.items.some((o) => o.id === first.id));
    const totals = (await admin.get("/api/admin/orders?sort=-total&limit=100")).data.items.map((o) => o.total);
    assert.deepEqual(totals, [...totals].sort((a, b) => b - a));
    assert.equal((await admin.get("/api/admin/orders?limit=3&page=2")).data.items.length, 3);
    assert.equal((await admin.get(`/api/admin/orders/${first.id}`)).data.order.id, first.id);
    assert.equal((await admin.get("/api/admin/orders/JSS0")).status, 404);
    assert.equal((await admin.get("/api/admin/orders?status=Lost")).status, 422);
    assert.equal((await admin.get("/api/admin/orders?from=yesterday")).status, 422);
  });
  it("status changes move stock: cancel returns it, un-cancel takes it, 409 when there is none", async () => {
    const p = await makeProduct({ stock: 4 });
    const placed = await new Client().post("/api/orders", order([{ productId: p.id, qty: 3 }]));
    const id = placed.data.order.id;
    assert.equal(await stockOf(p.id), 1);
    assert.equal((await admin.patch(`/api/admin/orders/${id}`, { status: "Delivered" })).data.order.status, "Delivered");
    assert.equal(await stockOf(p.id), 1, "other status changes do not touch stock");
    await admin.patch(`/api/admin/orders/${id}`, { status: "Cancelled" });
    assert.equal(await stockOf(p.id), 4);
    await admin.patch(`/api/admin/products/${p.id}`, { stock: 1 });
    const blocked = await admin.patch(`/api/admin/orders/${id}`, { status: "Processing" });
    assert.equal(blocked.status, 409); assert.equal(blocked.data.error.code, "INSUFFICIENT_STOCK");
    assert.equal((await admin.get(`/api/admin/orders/${id}`)).data.order.status, "Cancelled", "order unchanged after the failed reopen");
    await admin.patch(`/api/admin/products/${p.id}`, { stock: 5 });
    assert.equal((await admin.patch(`/api/admin/orders/${id}`, { status: "Processing" })).status, OK);
    assert.equal(await stockOf(p.id), 2);
  });
  it("payment status and notes; validation; delete", async () => {
    const p = await makeProduct();
    const placed = await new Client().post("/api/orders", order([{ productId: p.id, qty: 1 }]));
    const id = placed.data.order.id;
    const r = await admin.patch(`/api/admin/orders/${id}`, { paymentStatus: "Paid", notes: "Collected cash" });
    assert.equal(r.data.order.paymentStatus, "Paid"); assert.equal(r.data.order.notes, "Collected cash");
    assert.equal((await admin.patch(`/api/admin/orders/${id}`, { paymentStatus: "Maybe" })).status, 422);
    assert.equal((await admin.patch(`/api/admin/orders/${id}`, { status: "Lost" })).status, 422);
    assert.equal((await admin.patch(`/api/admin/orders/${id}`, {})).status, 422);
    assert.equal((await admin.del(`/api/admin/orders/${id}`)).status, OK);
    assert.equal((await admin.get(`/api/admin/orders/${id}`)).status, 404);
  });
  it("demo-history orders can be cancelled without changing stock", async () => {
    const list = (await admin.get("/api/admin/orders?status=Delivered&limit=100")).data.items.filter((o) => o.demoData);
    assert.ok(list.length > 0);
    const o = list[0];
    const before = await stockOf(o.items[0].id);
    await admin.patch(`/api/admin/orders/${o.id}`, { status: "Cancelled" });
    assert.equal(await stockOf(o.items[0].id), before);
    await admin.patch(`/api/admin/orders/${o.id}`, { status: o.status });
  });
});

/* ---------------------------------------------------------------- customers */

describe("admin customers", () => {
  it("lists registered and guest customers, searches, and shows order totals", async () => {
    const { u, id } = await registered();
    const p = await makeProduct({ price: 700 });
    const guestPhone = newPhone();
    await new Client().post("/api/orders", order([{ productId: p.id, qty: 1 }], { customer: { name: "Walk In", phone: guestPhone } }));

    const reg = (await admin.get(`/api/admin/customers?q=${u.email}`)).data.items.find((c) => c.id === id);
    assert.ok(reg && reg.registered === true && reg.orders === 0);
    const guest = (await admin.get(`/api/admin/customers?q=${guestPhone}`)).data.items[0];
    assert.equal(guest.registered, false); assert.equal(guest.id, `phone:${guestPhone}`);
    assert.equal(guest.orders, 1); assert.equal(guest.spent, 850);

    const list = (await admin.get("/api/admin/customers?limit=100")).data.items.map((c) => c.spent);
    assert.deepEqual(list, [...list].sort((a, b) => b - a));
    assert.equal((await admin.get(`/api/admin/customers/phone:${guestPhone}`)).status, 404, "guests are list-only");
  });
  it("read, edit (with conflicts) and delete a registered customer", async () => {
    const a = await registered(), b = await registered();
    const detail = await admin.get(`/api/admin/customers/${a.id}`);
    assert.equal(detail.data.customer.email, a.u.email); assert.ok(Array.isArray(detail.data.orders));
    assert.ok(!JSON.stringify(detail.data).match(/passwordHash|salt/i));

    const edited = await admin.patch(`/api/admin/customers/${a.id}`, { name: "Renamed By Admin", city: "Dahod" });
    assert.equal(edited.data.customer.name, "Renamed By Admin"); assert.equal(edited.data.customer.email, a.u.email);
    const clash = await admin.patch(`/api/admin/customers/${a.id}`, { email: b.u.email });
    assert.equal(clash.status, 409); assert.equal(clash.data.error.code, "EMAIL_TAKEN");
    assert.equal((await admin.patch(`/api/admin/customers/${a.id}`, {})).status, 422);

    assert.equal((await admin.del(`/api/admin/customers/${a.id}`)).status, OK);
    assert.equal((await a.c.get("/api/auth/me")).status, 401, "deleted account is signed out");
    assert.equal((await new Client().post("/api/auth/login", { identifier: a.u.email, password: a.u.password })).status, 401);
    assert.equal((await admin.get(`/api/admin/customers/${a.id}`)).status, 404);
  });
});

/* -------------------------------------------------------- policies / settings */

describe("admin policies (content management)", () => {
  const draft = { title: "Terms & Conditions (edited)", showNotice: false, sections: [{ heading: "Only section", body: "Hello **world**" }, { id: "keep-me", heading: "Second", body: "- a\n- b" }] };
  it("save replaces the page, public sees it; reset restores the default", async () => {
    const before = (await new Client().get("/api/policies/terms")).data.policy;
    const saved = await admin.put("/api/admin/policies/terms", draft);
    assert.equal(saved.status, OK);
    assert.equal(saved.data.policy.sections.length, 2); assert.equal(saved.data.policy.sections[1].id, "keep-me");
    assert.ok(saved.data.policy.sections[0].id, "missing ids are generated");
    assert.ok(+new Date(saved.data.policy.updatedAt) >= +new Date(before.updatedAt));

    const pub = (await new Client().get("/api/policies/terms")).data.policy;
    assert.equal(pub.title, draft.title); assert.equal(pub.showNotice, false); assert.equal(pub.sections.length, 2);
    assert.equal((await new Client().get("/api/policies/privacy")).data.policy.sections.length, 11, "other policy untouched");

    const reset = await admin.del("/api/admin/policies/terms");
    assert.equal(reset.data.policy.sections.length, before.sections.length); assert.equal(reset.data.policy.title, before.title);
  });
  it("validates the page", async () => {
    assert.equal((await admin.put("/api/admin/policies/terms", { ...draft, sections: [] })).status, 422);
    assert.equal((await admin.put("/api/admin/policies/terms", { ...draft, sections: [{ heading: "", body: "x" }] })).status, 422);
    assert.equal((await admin.put("/api/admin/policies/terms", { title: "x" })).status, 422);
    assert.equal((await admin.put("/api/admin/policies/nope", draft)).status, 404);
    assert.equal((await admin.get("/api/admin/policies/constructor")).status, 404);
  });
});

describe("admin settings", () => {
  it("changes show up in the public shop info and in checkout fees", async () => {
    const p = await makeProduct({ price: 400, stock: 50 });
    const q = () => new Client().post("/api/checkout/quote", { items: [{ productId: p.id, qty: 2 }], delivery: "home" });
    assert.equal((await q()).data.deliveryFee, 150);

    const r = await admin.patch("/api/admin/settings", { deliveryFee: 99, freeDeliveryAbove: 700 });
    assert.equal(r.status, OK); assert.equal(r.data.settings.deliveryFee, 99);
    const shop = (await new Client().get("/api/shop")).data;
    assert.equal(shop.delivery.fee, 99); assert.equal(shop.delivery.freeAbove, 700);
    const after = (await q()).data;
    assert.equal(after.subtotal, 800); assert.equal(after.deliveryFee, 0, "800 is above the new free-delivery limit");

    await admin.patch("/api/admin/settings", { deliveryFee: 150, freeDeliveryAbove: 5000 });
    assert.equal((await q()).data.deliveryFee, 150);
  });
  it("validates settings", async () => {
    assert.equal((await admin.patch("/api/admin/settings", {})).status, 422);
    assert.equal((await admin.patch("/api/admin/settings", { deliveryFee: -1 })).status, 422);
    assert.equal((await admin.patch("/api/admin/settings", { phones: ["abc"] })).status, 422);
    assert.equal((await admin.patch("/api/admin/settings", { phones: [] })).status, 422);
    assert.equal((await admin.get("/api/admin/settings")).data.settings.deliveryFee, 150);
  });
});

/* ----------------------------------------------------------------- dashboard */

describe("admin dashboard", () => {
  it("returns the numbers the dashboard screen needs", async () => {
    const r = await admin.get("/api/admin/dashboard?range=30");
    assert.equal(r.status, OK);
    for (const k of ["summary", "change", "revenueByDay", "ordersByStatus", "salesByCategory", "topProducts", "lowStock", "recentOrders", "totals"]) assert.ok(k in r.data, `missing ${k}`);
    assert.equal(r.data.revenueByDay.length, 30);
    assert.equal(r.data.ordersByStatus.length, 4);
    assert.ok(r.data.recentOrders.length <= 6);
    assert.ok(r.data.summary.revenue >= 0 && Number.isInteger(r.data.summary.orders));
    const all = await admin.get("/api/admin/dashboard?range=all");
    assert.equal(all.data.change, null); assert.ok(all.data.summary.orders >= r.data.summary.orders);
    assert.equal((await admin.get("/api/admin/dashboard")).data.range, "30", "default range");
    assert.equal((await admin.get("/api/admin/dashboard?range=5")).status, 422);
  });
});

/* -------------------------------------------------------------------- strict */

describe("strict / production-style server (no DEMO_MODE)", { skip: !STRICT && "set STRICT_URL to run" }, () => {
  it("serves the catalogue, starts with no orders, and never marks online payments as paid on its own", async () => {
    const c = new Client(STRICT);
    assert.ok((await c.get("/api/products?limit=100")).data.total >= 17);
    assert.equal((await c.get("/api/shop")).status, OK);
    const items = [{ productId: 1, qty: 1 }];
    const r = await c.post("/api/orders", order(items, { payment: "upi" }));
    assert.equal(r.status, 201);
    assert.equal(r.data.order.id, "JSS1001", "no demo history: the first real order is JSS1001");
    assert.equal(r.data.order.paymentStatus, "Pending online payment");
    assert.equal((await c.get("/api/admin/orders")).status, 401);
    assert.equal((await c.post("/api/admin/auth/login", { username: "admin", password: "admin123" })).status, 503);
  });
});
