/*
 * NOTE: start the test servers with explicit credentials (see docs/api/resources.md, "Running the tests").
 * The tests must not depend on your real .env or touch the real database: start the test servers with STORAGE=memory and demo server = DEMO_MODE=true ADMIN_USERNAME=admin ADMIN_PASSWORD=admin123;
 * strict server = DEMO_MODE=false and a too-short ADMIN_PASSWORD (admin "not configured").
 *
 * Integration tests for the auth API. Run against a running server:
 *
 *   BASE_URL=http://localhost:3000 node --test scripts/test-auth-api.mjs
 *   (optional) STRICT_URL=http://localhost:3001  -> also checks a production-style server started WITHOUT DEMO_MODE
 *
 * BASE_URL server: `next dev`, or `DEMO_MODE=true SESSION_SECRET=<32+ chars> next start`.
 * STRICT_URL server: `SESSION_SECRET=<32+ chars> next start` (no DEMO_MODE, no ADMIN_PASSWORD).
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BASE, STRICT, Client, newPhone, newUser, registered, uid } from "./lib/client.mjs";

describe("register", () => {
  it("validates every field (422 + field messages)", async () => {
    const r = await new Client().post("/api/auth/register", { name: "A", email: "nope", phone: "123", password: "short" });
    assert.equal(r.status, 422);
    assert.equal(r.data.error.code, "VALIDATION_FAILED");
    assert.deepEqual(Object.keys(r.data.error.fields).sort(), ["email", "name", "password", "phone"]);
  });
  it("rejects a password without a number", async () => {
    const r = await new Client().post("/api/auth/register", newUser({ password: "onlyletters" }));
    assert.equal(r.status, 422); assert.ok(r.data.error.fields.password);
  });
  it("requires application/json (415) and valid JSON (400)", async () => {
    const c = new Client();
    assert.equal((await c.post("/api/auth/register", "a=b", { raw: true, headers: { "content-type": "text/plain" } })).status, 415);
    assert.equal((await c.post("/api/auth/register", "{bad", { raw: true, headers: { "content-type": "application/json" } })).status, 400);
  });
  it("creates the account, logs in, sets a hardened cookie, and never returns the password", async () => {
    const { c, u, r } = await registered();
    assert.equal(r.data.user.email, u.email);
    assert.equal(r.data.user.role, "customer");
    assert.ok(!JSON.stringify(r.data).match(/password|hash/i), "response must not contain password data");
    const sc = c.lastSetCookie.find((s) => s.startsWith("jss_session="));
    assert.match(sc, /HttpOnly/i); assert.match(sc, /SameSite=lax/i); assert.match(sc, /Max-Age=/i);
    assert.equal(r.headers.get("cache-control"), "no-store");
    const me = await c.get("/api/auth/me");
    assert.equal(me.status, 200); assert.equal(me.data.user.name, "Test Buyer");
  });
  it("rejects a duplicate email (any letter case) and a duplicate mobile number with 409", async () => {
    const { u } = await registered();
    const a = await new Client().post("/api/auth/register", newUser({ email: u.email.toUpperCase() }));
    assert.equal(a.status, 409); assert.equal(a.data.error.code, "EMAIL_TAKEN"); assert.ok(a.data.error.fields.email);
    const b = await new Client().post("/api/auth/register", newUser({ phone: u.phone }));
    assert.equal(b.status, 409); assert.equal(b.data.error.code, "PHONE_TAKEN");
  });
});

describe("login / logout / me", () => {
  it("gives the same generic 401 for a wrong password and an unknown account", async () => {
    const { u } = await registered();
    const c = new Client();
    const wrong = await c.post("/api/auth/login", { identifier: u.email, password: "wrongpass9" });
    const unknown = await c.post("/api/auth/login", { identifier: `nobody.${uid()}@example.com`, password: "wrongpass9" });
    assert.equal(wrong.status, 401); assert.equal(unknown.status, 401);
    assert.equal(wrong.data.error.message, unknown.data.error.message);
  });
  it("logs in by email or by mobile number; 'remember' controls the cookie lifetime", async () => {
    const { u } = await registered();
    const a = new Client();
    assert.equal((await a.post("/api/auth/login", { identifier: u.email, password: u.password })).status, 200);
    assert.ok(!/Max-Age/i.test(a.lastSetCookie[0]), "no remember -> browser-session cookie");
    const b = new Client();
    assert.equal((await b.post("/api/auth/login", { identifier: u.phone, password: u.password, remember: true })).status, 200);
    assert.match(b.lastSetCookie[0], /Max-Age=2592000/);
    assert.equal((await b.get("/api/auth/me")).data.user.phone, u.phone);
  });
  it("locks out after 5 wrong passwords (429 + Retry-After), even with the right password", async () => {
    const { u } = await registered();
    const c = new Client();
    for (let i = 0; i < 5; i++) assert.equal((await c.post("/api/auth/login", { identifier: u.email, password: "wrongpass9" })).status, 401);
    const locked = await c.post("/api/auth/login", { identifier: u.email, password: u.password });
    assert.equal(locked.status, 429);
    assert.ok(Number(locked.headers.get("retry-after")) > 0);
  });
  it("me: 401 without a cookie, and 401 for a tampered cookie", async () => {
    assert.equal((await new Client().get("/api/auth/me")).status, 401);
    const { c } = await registered();
    c.jar.jss_session = c.jar.jss_session.slice(0, -3) + "abc";
    assert.equal((await c.get("/api/auth/me")).status, 401);
  });
  it("logout clears the cookie", async () => {
    const { c } = await registered();
    const r = await c.post("/api/auth/logout");
    assert.equal(r.status, 200);
    assert.match(c.lastSetCookie[0], /Max-Age=0/);
    assert.equal((await c.get("/api/auth/me")).status, 401);
  });
  it("blocks cross-site writes (Origin that is not this host) with 403", async () => {
    const r = await new Client().post("/api/auth/login", { identifier: "a@b.co", password: "x" }, { headers: { origin: "https://evil.example" } });
    assert.equal(r.status, 403); assert.equal(r.data.error.code, "BAD_ORIGIN");
  });
});

describe("profile", () => {
  it("updates the profile and rejects another user's email / phone", async () => {
    const { c } = await registered();
    const other = await registered();
    const ok = await c.patch("/api/auth/me", { name: "New Name", email: `n.${uid()}@example.com`, phone: newPhone(), address: "Main road", city: "Limkheda", pincode: "389160" });
    assert.equal(ok.status, 200); assert.equal(ok.data.user.city, "Limkheda");
    const clash = await c.patch("/api/auth/me", { name: "New Name", email: other.u.email, phone: newPhone() });
    assert.equal(clash.status, 409); assert.equal(clash.data.error.code, "EMAIL_TAKEN");
    assert.equal((await c.patch("/api/auth/me", { name: "X", email: "bad", phone: "1" })).status, 422);
    assert.equal((await new Client().patch("/api/auth/me", { name: "Nope", email: "a@b.co", phone: newPhone() })).status, 401);
  });
});

describe("change password", () => {
  it("checks the current password, then signs out other devices but keeps this one", async () => {
    const { c, u } = await registered();
    const other = new Client();
    assert.equal((await other.post("/api/auth/login", { identifier: u.email, password: u.password })).status, 200);

    const wrong = await c.post("/api/auth/change-password", { currentPassword: "wrongpass9", newPassword: "newpass456" });
    assert.equal(wrong.status, 422); assert.ok(wrong.data.error.fields.currentPassword);
    const same = await c.post("/api/auth/change-password", { currentPassword: u.password, newPassword: u.password });
    assert.equal(same.status, 422);

    const ok = await c.post("/api/auth/change-password", { currentPassword: u.password, newPassword: "newpass456" });
    assert.equal(ok.status, 200);
    assert.equal((await c.get("/api/auth/me")).status, 200, "this device stays signed in");
    assert.equal((await other.get("/api/auth/me")).status, 401, "other device is signed out");

    const fresh = new Client();
    assert.equal((await fresh.post("/api/auth/login", { identifier: u.email, password: u.password })).status, 401);
    assert.equal((await fresh.post("/api/auth/login", { identifier: u.email, password: "newpass456" })).status, 200);
  });
});

describe("forgot / reset password (demo mode)", () => {
  it("never reveals whether an email exists; known emails get a demo code", async () => {
    const { u } = await registered();
    const unknown = await new Client().post("/api/auth/forgot-password", { email: `ghost.${uid()}@example.com` });
    const known = await new Client().post("/api/auth/forgot-password", { email: u.email });
    assert.equal(unknown.status, 200); assert.equal(known.status, 200);
    assert.equal(unknown.data.message, known.data.message);
    assert.equal(unknown.data.demoCode, undefined);
    assert.match(known.data.demoCode, /^\d{6}$/);
  });
  it("resets with the code (once only), signs out old sessions, and the old password stops working", async () => {
    const { c, u } = await registered();
    const f = await new Client().post("/api/auth/forgot-password", { email: u.email });
    const code = f.data.demoCode;
    const resend = await new Client().post("/api/auth/forgot-password", { email: u.email });
    assert.equal(resend.data.demoCode, undefined, "a second code within a minute is not issued");

    const reset = new Client();
    const bad = await reset.post("/api/auth/reset-password", { email: u.email, code: code === "000000" ? "111111" : "000000", password: "brandnew789" });
    assert.equal(bad.status, 422); assert.ok(bad.data.error.fields.code);
    const weak = await reset.post("/api/auth/reset-password", { email: u.email, code, password: "weak" });
    assert.equal(weak.status, 422);
    assert.equal((await reset.post("/api/auth/reset-password", { email: u.email, code, password: "brandnew789" })).status, 200);
    assert.equal((await reset.post("/api/auth/reset-password", { email: u.email, code, password: "another1234" })).status, 422, "code is single use");

    assert.equal((await c.get("/api/auth/me")).status, 401, "old session is signed out");
    const login = new Client();
    assert.equal((await login.post("/api/auth/login", { identifier: u.email, password: u.password })).status, 401);
    assert.equal((await login.post("/api/auth/login", { identifier: u.email, password: "brandnew789" })).status, 200);
  });
  it("two-step reset: verify the code first, then set the new password with the one-time token", async () => {
    const { u } = await registered();
    const f = await new Client().post("/api/auth/forgot-password", { email: u.email });
    const code = f.data.demoCode;
    const c = new Client();
    const bad = await c.post("/api/auth/verify-code", { email: u.email, code: code === "000000" ? "111111" : "000000" });
    assert.equal(bad.status, 422); assert.ok(bad.data.error.fields.code);
    const ok = await c.post("/api/auth/verify-code", { email: u.email, code });
    assert.equal(ok.status, 200); assert.ok(ok.data.resetToken);
    assert.equal((await c.post("/api/auth/verify-code", { email: u.email, code })).status, 422, "code is single use");
    assert.equal((await c.post("/api/auth/reset-password", { email: u.email, resetToken: ok.data.resetToken, password: "weak" })).status, 422);
    assert.equal((await c.post("/api/auth/reset-password", { email: u.email, resetToken: "x".repeat(48), password: "brandnew789" })).status, 422, "wrong token");
    assert.equal((await c.post("/api/auth/reset-password", { email: u.email, resetToken: ok.data.resetToken, password: "brandnew789" })).status, 200);
    assert.equal((await c.post("/api/auth/reset-password", { email: u.email, resetToken: ok.data.resetToken, password: "another1234" })).status, 422, "token is single use");
    assert.equal((await new Client().post("/api/auth/login", { identifier: u.email, password: "brandnew789" })).status, 200);
  });
});

describe("demo customer account", () => {
  it("demo@jss.com / demo1234 exists in demo mode", async () => {
    const c = new Client();
    const r = await c.post("/api/auth/login", { identifier: "demo@jss.com", password: "demo1234" });
    assert.equal(r.status, 200); assert.equal(r.data.user.id, "u_demo");
  });
});

describe("admin auth", () => {
  it("rejects wrong credentials, accepts admin / admin123 in demo mode", async () => {
    const c = new Client();
    assert.equal((await c.post("/api/admin/auth/login", { username: "admin", password: "nope" })).status, 401);
    const ok = await c.post("/api/admin/auth/login", { username: "admin", password: "admin123" });
    assert.equal(ok.status, 200); assert.equal(ok.data.admin.role, "admin");
    assert.match(c.lastSetCookie[0], /jss_admin_session=.*HttpOnly/i);
    assert.equal((await c.get("/api/admin/auth/me")).data.admin.username, "admin");
    assert.equal((await c.post("/api/admin/auth/logout")).status, 200);
    assert.equal((await c.get("/api/admin/auth/me")).status, 401);
  });
  it("keeps customer and admin sessions separate", async () => {
    const { c } = await registered();
    assert.equal((await c.get("/api/admin/auth/me")).status, 401, "a customer cookie is not an admin");
    const admin = new Client();
    await admin.post("/api/admin/auth/login", { username: "admin", password: "admin123" });
    assert.equal((await admin.get("/api/auth/me")).status, 401, "an admin cookie is not a customer");
  });
  it("locks out after repeated wrong passwords", async () => {
    const c = new Client();
    for (let i = 0; i < 5; i++) assert.equal((await c.post("/api/admin/auth/login", { username: "admin", password: "bad" + i })).status, 401);
    assert.equal((await c.post("/api/admin/auth/login", { username: "admin", password: "admin123" })).status, 429);
  });
});

describe("strict / production-style server (no DEMO_MODE)", { skip: !STRICT && "set STRICT_URL to run" }, () => {
  it("has no demo account, no default admin, no reset code in responses, and a Secure cookie", async () => {
    const c = new Client(STRICT);
    assert.equal((await c.post("/api/auth/login", { identifier: "demo@jss.com", password: "demo1234" })).status, 401, "demo user must not exist");
    const admin = await c.post("/api/admin/auth/login", { username: "admin", password: "admin123" });
    assert.equal(admin.status, 503); assert.equal(admin.data.error.code, "ADMIN_NOT_CONFIGURED");

    const u = newUser();
    const reg = await c.post("/api/auth/register", u);
    assert.equal(reg.status, 201);
    assert.match(c.lastSetCookie[0], /; Secure/i);
    const f = await new Client(STRICT).post("/api/auth/forgot-password", { email: u.email });
    assert.equal(f.status, 200); assert.equal(f.data.demoCode, undefined, "the code must never be returned in production");
  });
});
