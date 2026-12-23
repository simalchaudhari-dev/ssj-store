import { randomUUID } from "node:crypto";
import { SHOP_DATA } from "@/lib/data";
import { DEFAULT_POLICIES } from "@/lib/policies";
import { isDemo } from "../../config";

/*
 * The in-memory "database" behind every repository except users (see repos/users.js).
 * Seeded from the website's static data. It is reset when the server restarts and is not shared between
 * serverless instances. When Postgres is connected, each repository file gets a Prisma implementation
 * with the same function names, and this file goes away.
 *
 * Demo orders are only seeded in demo mode, so a real launch starts with an empty order book.
 */
const clone = (x) => structuredClone(x);

export const db = (globalThis.__jssDb ||= {
  categories: clone(SHOP_DATA.categories),
  products: clone(SHOP_DATA.products).map((p) => ({ active: true, uuid: randomUUID(), ...p })),
  orders: isDemo() ? clone(SHOP_DATA.orders) : [],
  policies: clone(DEFAULT_POLICIES),
  settings: {
    name: SHOP_DATA.shop.name,
    tagline: SHOP_DATA.shop.tagline,
    address: SHOP_DATA.shop.address,
    phones: [...SHOP_DATA.shop.phones],
    email: "",
    hours: "",
    acceptOrders: true,
    lowStockAt: 10,
    deliveryFee: 150,
    freeDeliveryAbove: 5000,
  },
});

export const copy = clone;
