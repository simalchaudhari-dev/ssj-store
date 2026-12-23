/* Shared helpers for the API integration tests (cookie jar, unique data, admin login). */
import assert from "node:assert/strict";

export const BASE = process.env.BASE_URL || "http://localhost:3000";
export const STRICT = process.env.STRICT_URL || "";

let ipCounter = 0;
/** A client with its own cookie jar and its own (fake) IP, so rate limits never leak between tests. */
export class Client {
  constructor(base = BASE) {
    this.base = base;
    this.jar = {};
    this.ip = `10.${(process.pid % 200) + 1}.${Math.floor(++ipCounter / 250)}.${(ipCounter % 250) + 1}`;
    this.lastSetCookie = [];
  }
  cookieHeader() { return Object.entries(this.jar).map(([k, v]) => `${k}=${v}`).join("; "); }
  async call(method, path, body, { headers = {}, raw = false } = {}) {
    const res = await fetch(this.base + path, {
      method,
      headers: { "x-forwarded-for": this.ip, ...(raw ? {} : body !== undefined ? { "content-type": "application/json" } : {}), ...(this.cookieHeader() ? { cookie: this.cookieHeader() } : {}), ...headers },
      body: raw ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });
    this.lastSetCookie = res.headers.getSetCookie();
    for (const sc of this.lastSetCookie) {
      const [pair, ...attrs] = sc.split(";");
      const [name, ...v] = pair.split("=");
      const value = v.join("=");
      if (/max-age=0/i.test(attrs.join(";")) || value === "") delete this.jar[name]; else this.jar[name] = value;
    }
    let data = null;
    try { data = await res.json(); } catch {}
    return { status: res.status, data, headers: res.headers };
  }
  get(p, o) { return this.call("GET", p, undefined, o); }
  post(p, b, o) { return this.call("POST", p, b, o); }
  patch(p, b, o) { return this.call("PATCH", p, b, o); }
  put(p, b, o) { return this.call("PUT", p, b, o); }
  del(p, o) { return this.call("DELETE", p, undefined, o); }
}

export const uid = () => Math.random().toString(36).slice(2, 10);
export const newPhone = () => "9" + String(Math.floor(100000000 + Math.random() * 899999999)).slice(0, 9);
export const newUser = (over = {}) => ({ name: "Test Buyer", email: `t.${uid()}@example.com`, phone: newPhone(), password: "abc12345", ...over });

export async function registered(over) {
  const c = new Client();
  const u = newUser(over);
  const r = await c.post("/api/auth/register", u);
  assert.equal(r.status, 201, JSON.stringify(r.data));
  return { c, u, r, id: r.data.user.id };
}

/** A client that is logged in as the admin (demo mode: admin / admin123). */
export async function adminClient() {
  const c = new Client();
  const r = await c.post("/api/admin/auth/login", { username: "admin", password: "admin123" });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  return c;
}
