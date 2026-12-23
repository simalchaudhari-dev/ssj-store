import pg from "pg";

/*
 * One shared connection pool to Supabase Postgres.
 * DATABASE_URL = the transaction pooler (port 6543). The Prisma-only "pgbouncer=true" flag is removed because the pg driver rejects unknown options.
 * Columns are "timestamp without time zone" holding UTC (that is how Prisma wrote them), so they are read and written as UTC here.
 */
pg.types.setTypeParser(1114, (v) => new Date(v.replace(" ", "T") + "Z"));

function makePool() {
  const url = new URL(process.env.DATABASE_URL);
  url.searchParams.delete("pgbouncer");
  const pool = new pg.Pool({
    connectionString: url.toString(),
    ssl: { rejectUnauthorized: false }, // TLS is used; the certificate chain is not verified (see docs/database.md)
    max: 5,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 15_000,
  });
  pool.on("error", (e) => console.error("[db] idle client error:", e?.code || e?.message));
  return pool;
}

export const pool = () => (globalThis.__jssPgPool ||= makePool());

/** Run one query. Returns the pg result ({ rows, rowCount }). */
export const query = (text, params) => pool().query(text, params);

/** Run several statements in one transaction. fn gets a client with .query(); everything is rolled back if fn throws. */
export async function transaction(fn) {
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const out = await fn(client);
    await client.query("COMMIT");
    return out;
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

/** SQL for "now in UTC" and for turning an ISO string into a UTC timestamp. */
export const NOW_UTC = "(now() AT TIME ZONE 'UTC')";
export const utc = (n) => `($${n}::timestamptz AT TIME ZONE 'UTC')`;
export const iso = (d) => (d instanceof Date ? d.toISOString() : d ?? null);

/**
 * Build "col = $n, ..." for an UPDATE from a patch. cols maps patch keys to column names; unknown keys are ignored.
 * Returns { sets, values } where values start at $startAt.
 */
export function setClause(patch, cols, startAt = 1) {
  const sets = [], values = [];
  for (const [key, col] of Object.entries(cols)) {
    if (patch[key] === undefined) continue;
    values.push(patch[key]);
    sets.push(`"${col}" = $${startAt + values.length - 1}`);
  }
  return { sets, values };
}
