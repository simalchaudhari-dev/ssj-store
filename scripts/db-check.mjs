/*
 * Checks the database connections from .env and shows what is in the public schema.
 *   npm run db:check
 * Never prints passwords or full connection strings.
 */
import "dotenv/config";
import pg from "pg";

const { Client } = pg;
const targets = [
  ["DATABASE_URL (app, transaction pooler)", process.env.DATABASE_URL],
  ["DIRECT_URL   (migrations, session pooler)", process.env.DIRECT_URL],
];

function describe(url) {
  try { const u = new URL(url); return `${u.hostname}:${u.port || 5432}/${u.pathname.slice(1)} as ${decodeURIComponent(u.username)}`; } catch { return "(not a valid URL)"; }
}

let failed = false;
for (const [label, url] of targets) {
  if (!url) { console.log(`✗ ${label}: not set in .env`); failed = true; continue; }
  // pgbouncer=true is a Prisma-only flag; the plain pg driver does not need it
  const clean = new URL(url); clean.searchParams.delete("pgbouncer");
  const client = new Client({ connectionString: clean.toString(), ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 15000 });
  try {
    await client.connect();
    const { rows: [v] } = await client.query("select current_database() as db, current_user as usr, version() as v");
    const { rows: tables } = await client.query("select table_name from information_schema.tables where table_schema = 'public' order by 1");
    console.log(`✓ ${label}`);
    console.log(`    ${describe(url)}`);
    console.log(`    ${v.v.split(",")[0]}`);
    console.log(`    tables in public: ${tables.length ? tables.map((t) => t.table_name).join(", ") : "(none, empty)"}`);
  } catch (e) {
    failed = true;
    console.log(`✗ ${label}: ${e.code || ""} ${e.message}`);
    console.log(`    ${describe(url)}`);
  } finally {
    await client.end().catch(() => {});
  }
}
process.exit(failed ? 1 : 0);
