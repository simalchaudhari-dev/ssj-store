import { useDatabase } from "./mode";
import * as memory from "./memory/admin";
import * as postgres from "./pg/admin";

/* Picks Postgres or in-memory storage (see ./mode.js). Services import from here only. */
export const adminRepo = useDatabase() ? postgres.adminRepo : memory.adminRepo;
