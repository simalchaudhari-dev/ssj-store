import { randomUUID } from "node:crypto";
import { SHOP_DATA } from "@/lib/data";
import { hashPassword } from "../../auth/password";
import { isDemo } from "../../config";
import { UniqueViolation } from "../errors";

/*
 * USER REPOSITORY: the only place that knows where users are stored.
 *
 * Right now they live in memory (reset whenever the server restarts, not shared between serverless instances).
 * When the database is connected, re-implement these functions with Prisma and nothing else has to change:
 *
 *   findById Â· findByEmail Â· findByPhone Â· create(data) Â· update(id, patch) Â· list() Â· remove(id) Â· count()
 *
 * Record shape: { id, name, email, phone, address, city, pincode, passwordHash, sessionVersion, createdAt }
 * create() and update() must throw UniqueViolation({ field: "email" | "phone" }) on a duplicate
 * (in Prisma: catch error code P2002 and read meta.target).
 */
export { UniqueViolation };

const state = (globalThis.__jssUserRepo ||= { users: new Map(), ready: null });

// Demo customer (non-production, or DEMO_MODE=true): the first customer of the demo order history,
// so "My orders" is not empty. Login: demo@jss.com / demo1234
function seed() {
  state.ready ||= (async () => {
    if (!isDemo()) return;
    const first = SHOP_DATA.orders[0];
    const u = {
      id: "u_demo", name: first.customer, email: "demo@jss.com", phone: first.phone, address: "Jhalod Road", city: "Limkheda", pincode: "389160",
      passwordHash: await hashPassword("demo1234"), sessionVersion: 0, createdAt: new Date().toISOString(),
    };
    state.users.set(u.id, u);
  })();
  return state.ready;
}

const find = (pred) => { for (const u of state.users.values()) if (pred(u)) return u; return null; };
const clone = (u) => (u ? { ...u } : null);

export const userRepo = {
  async findById(id) { await seed(); return clone(state.users.get(id)); },
  async findByEmail(email) { await seed(); return clone(find((u) => u.email === email)); },
  async findByPhone(phone) { await seed(); return clone(find((u) => u.phone === phone)); },

  async create(data) {
    await seed();
    if (find((u) => u.email === data.email)) throw new UniqueViolation("email");
    if (find((u) => u.phone === data.phone)) throw new UniqueViolation("phone");
    const rec = { address: "", city: "", pincode: "", sessionVersion: 0, ...data, id: "u_" + randomUUID(), createdAt: new Date().toISOString() };
    state.users.set(rec.id, rec);
    return clone(rec);
  },

  async update(id, patch) {
    await seed();
    const cur = state.users.get(id);
    if (!cur) return null;
    if (patch.email && find((u) => u.id !== id && u.email === patch.email)) throw new UniqueViolation("email");
    if (patch.phone && find((u) => u.id !== id && u.phone === patch.phone)) throw new UniqueViolation("phone");
    const next = { ...cur, ...patch };
    state.users.set(id, next);
    return clone(next);
  },

  async list() { await seed(); return [...state.users.values()].map(clone); },

  async remove(id) { await seed(); return state.users.delete(id); },

  async count() { await seed(); return state.users.size; },
};
