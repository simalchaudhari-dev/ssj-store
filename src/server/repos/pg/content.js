import { DEFAULT_POLICIES } from "@/lib/policies";
import { SHOP_DATA } from "@/lib/data";
import { NOW_UTC, iso, query } from "./pool";

/* POLICY PAGES and SHOP SETTINGS on Postgres: same functions and shapes as ../memory/content.js. */
const clone = (x) => structuredClone(x);

export const policyRepo = {
  async keys() { return Object.keys(DEFAULT_POLICIES); },

  async get(key) {
    if (!Object.hasOwn(DEFAULT_POLICIES, key)) return null; // only known pages ("constructor" etc. are not policies)
    const r = await query(`SELECT title, "showNotice", sections, "updatedAt" FROM "Policy" WHERE key = $1`, [key]);
    const p = r.rows[0];
    if (!p) return clone(DEFAULT_POLICIES[key]); // not edited yet: the built-in text
    return { title: p.title, showNotice: p.showNotice, sections: p.sections, updatedAt: iso(p.updatedAt) };
  },

  async save(key, policy) {
    await query(
      `INSERT INTO "Policy" (key, title, "showNotice", sections, "updatedAt") VALUES ($1,$2,$3,$4::jsonb, ${NOW_UTC})
       ON CONFLICT (key) DO UPDATE SET title = EXCLUDED.title, "showNotice" = EXCLUDED."showNotice", sections = EXCLUDED.sections, "updatedAt" = ${NOW_UTC}`,
      [key, policy.title, policy.showNotice !== false, JSON.stringify(policy.sections)],
    );
    return this.get(key);
  },

  async reset(key) { return this.save(key, DEFAULT_POLICIES[key]); },
};

const DEFAULTS = { name: SHOP_DATA.shop.name, tagline: SHOP_DATA.shop.tagline, address: SHOP_DATA.shop.address, phones: SHOP_DATA.shop.phones, email: "", hours: "", acceptOrders: true, lowStockAt: 10, deliveryFee: 150, freeDeliveryAbove: 5000 };

export const settingsRepo = {
  async get() {
    const r = await query(`SELECT name, tagline, address, phones, email, hours, "acceptOrders", "lowStockAt", "deliveryFee"::float8 AS "deliveryFee", "freeDeliveryAbove"::float8 AS "freeDeliveryAbove" FROM "Setting" WHERE id = 1`);
    return r.rows[0] || clone(DEFAULTS);
  },
  async update(patch) {
    const s = { ...(await this.get()), ...patch };
    await query(
      `INSERT INTO "Setting" (id, name, tagline, address, phones, email, hours, "acceptOrders", "lowStockAt", "deliveryFee", "freeDeliveryAbove", "updatedAt") VALUES (1,$1,$2,$3,$4,$5,$6,$7,$8,$9,$10, ${NOW_UTC})
       ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, tagline = EXCLUDED.tagline, address = EXCLUDED.address, phones = EXCLUDED.phones,
         email = EXCLUDED.email, hours = EXCLUDED.hours, "acceptOrders" = EXCLUDED."acceptOrders", "lowStockAt" = EXCLUDED."lowStockAt",
         "deliveryFee" = EXCLUDED."deliveryFee", "freeDeliveryAbove" = EXCLUDED."freeDeliveryAbove", "updatedAt" = ${NOW_UTC}`,
      [s.name, s.tagline ?? "", s.address, s.phones, s.email ?? "", s.hours ?? "", s.acceptOrders !== false, s.lowStockAt ?? 10, s.deliveryFee, s.freeDeliveryAbove],
    );
    return this.get();
  },
};
