import { useDatabase } from "./mode";
import * as memory from "./memory/config";
import * as postgres from "./pg/config";

/* Picks Postgres or in-memory storage (see ./mode.js). Services import from here only. */
export const configRepo = useDatabase() ? postgres.configRepo : memory.configRepo;
