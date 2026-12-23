/*
 * Seed: puts the starting data into the database.
 *
 *   npm run db:seed                 admin login + catalogue + policies + shop settings + order counter
 *   npm run db:seed:reset-admin     the same, and also sets the admin's password again from .env (signs the admin out everywhere)
 *
 * What it creates
 *   - ADMIN login from .env (ADMIN_USERNAME / ADMIN_PASSWORD). The password is never printed or stored in plain text
 *     (salted scrypt hash, the same format the login API checks).
 *   - 8 categories and 17 products (the website's sample catalogue, SAMPLE PRICES, with the same ids as the website)
 *   - the Terms & Conditions and Privacy Policy pages (sample text, editable in the admin panel)
 *   - the shop settings row (name, address, phones, delivery fee) and the order-number counter (first order = JSS1001)
 *
 * Safe to run any number of times: rows that already exist are left alone, so edits made in the admin panel are never
 * overwritten. Everything runs in one transaction. Uses DIRECT_URL (session pooler), falling back to DATABASE_URL.
 */
import "dotenv/config";
import { randomUUID } from "node:crypto";
import pg from "pg";
import { hashPassword } from "../src/server/auth/password.js";
import { SHOP_DATA } from "../src/lib/data.js";
import { DEFAULT_POLICIES } from "../src/lib/policies.js";

const resetPassword = process.argv.includes("--reset-password");
const username = (process.env.ADMIN_USERNAME || "").trim();
const password = process.env.ADMIN_PASSWORD || "";
const url = process.env.DIRECT_URL || process.env.DATABASE_URL;

const WEAK = ["admin123", "password", "password123", "apna-strong-password-123", "changeme", "12345678910"];
const fail = (msg) => { console.error(`✗ ${msg}`); process.exit(1); };

if (!url) fail("DIRECT_URL (or DATABASE_URL) is not set in .env");
if (!/^[A-Za-z0-9._-]{3,40}$/.test(username)) fail("ADMIN_USERNAME in .env must be 3-40 characters: letters, numbers, . _ -");
if (password.length < 10) fail("ADMIN_PASSWORD in .env must be at least 10 characters");
if (WEAK.includes(password.toLowerCase()) || password.toLowerCase().includes(username.toLowerCase())) fail("ADMIN_PASSWORD in .env is too easy to guess. Use a long random one.");

// pgbouncer=true is a Prisma-only flag; the plain pg driver does not need it.
const clean = new URL(url);
clean.searchParams.delete("pgbouncer");
// TLS is used, but the server certificate chain is not verified (fine for a one-off seed script).
const client = new pg.Client({ connectionString: clean.toString(), ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 20000 });

const report = [];
const note = (what, added, total) => report.push(`  ${what.padEnd(20)} ${added ? `+${added} new` : "already there"}  (${total} in total)`);
const countOf = async (table) => (await client.query(`SELECT count(*)::int AS n FROM "${table}"`)).rows[0].n;

async function seedAdmin() {
  const { rows } = await client.query('SELECT id FROM "AdminUser" WHERE username = $1', [username]);
  if (rows.length === 0) {
    await client.query(
      'INSERT INTO "AdminUser" (id, username, "passwordHash", "sessionVersion", "createdAt", "updatedAt") VALUES ($1, $2, $3, 0, now(), now())',
      [randomUUID(), username, await hashPassword(password)],
    );
    report.push(`  admin login          created "${username}"`);
  } else if (resetPassword) {
    await client.query(
      'UPDATE "AdminUser" SET "passwordHash" = $2, "sessionVersion" = "sessionVersion" + 1, "updatedAt" = now() WHERE username = $1',
      [username, await hashPassword(password)],
    );
    report.push(`  admin login          "${username}" existed: password reset from .env (open admin sessions are signed out)`);
  } else {
    report.push(`  admin login          "${username}" already exists, unchanged (to reset the password: npm run db:seed:reset-admin)`);
  }
}

async function seedCatalogue() {
  let added = 0;
  for (const c of SHOP_DATA.categories) {
    const r = await client.query('INSERT INTO "Category" (id, name, icon) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING', [c.id, c.name, c.icon]);
    added += r.rowCount;
  }
  note("categories", added, await countOf("Category"));

  added = 0;
  for (const p of SHOP_DATA.products) {
    const r = await client.query(
      `INSERT INTO "Product" (id, name, "categoryId", brand, price, mrp, unit, stock, image, "desc", active, rating, "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, true, $11, now()) ON CONFLICT (id) DO NOTHING`,
      [p.id, p.name, p.cat, p.brand, p.price, p.mrp, p.unit, p.stock, p.image, p.desc, p.rating],
    );
    added += r.rowCount;
  }
  // products were inserted with explicit ids, so move the auto-increment past them (otherwise the next new product would clash)
  await client.query(`SELECT setval(pg_get_serial_sequence('"Product"', 'id'), GREATEST((SELECT COALESCE(MAX(id), 0) FROM "Product"), 1))`);
  note("products", added, await countOf("Product"));
}

async function seedPolicies() {
  let added = 0;
  for (const [key, p] of Object.entries(DEFAULT_POLICIES)) {
    const r = await client.query(
      'INSERT INTO "Policy" (key, title, "showNotice", sections, "updatedAt") VALUES ($1, $2, $3, $4::jsonb, $5) ON CONFLICT (key) DO NOTHING',
      [key, p.title, p.showNotice, JSON.stringify(p.sections), p.updatedAt],
    );
    added += r.rowCount;
  }
  note("policy pages", added, await countOf("Policy"));
}

async function seedSettingsAndCounter() {
  const s = SHOP_DATA.shop;
  const r = await client.query(
    `INSERT INTO "Setting" (id, name, tagline, address, phones, "deliveryFee", "freeDeliveryAbove", "updatedAt")
     VALUES (1, $1, $2, $3, $4, 150, 5000, now()) ON CONFLICT (id) DO NOTHING`,
    [s.name, s.tagline, s.address, s.phones],
  );
  note("shop settings", r.rowCount, await countOf("Setting"));
  const c = await client.query(`INSERT INTO "Counter" (key, value) VALUES ('order', 1000) ON CONFLICT (key) DO NOTHING`);
  note("order counter", c.rowCount, await countOf("Counter"));
}

try {
  await client.connect();
  await client.query("BEGIN");
  await seedAdmin();
  await seedCatalogue();
  await seedPolicies();
  await seedSettingsAndCounter();
  await client.query("COMMIT");
  console.log("✓ Seed finished:");
  console.log(report.join("\n"));
  console.log(`  admin accounts in the database: ${await countOf("AdminUser")}`);
} catch (e) {
  await client.query("ROLLBACK").catch(() => {});
  fail(`${e.code || ""} ${e.message}  (nothing was changed)`);
} finally {
  await client.end().catch(() => {});
}
