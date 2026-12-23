/*
 * Where data is stored.
 *   DATABASE_URL set          -> Postgres (Supabase), the repositories in ./pg
 *   no DATABASE_URL           -> in memory, the repositories in ./memory (lost on restart; used by the API tests)
 *   STORAGE=memory            -> force in-memory even when DATABASE_URL is set (the API tests do this so they never touch the real database)
 */
export const useDatabase = () => Boolean(process.env.DATABASE_URL) && process.env.STORAGE !== "memory";
