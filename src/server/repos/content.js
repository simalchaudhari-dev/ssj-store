import { useDatabase } from "./mode";
import * as memory from "./memory/content";
import * as postgres from "./pg/content";

/* Picks Postgres or in-memory storage (see ./mode.js). Services import from here only. */
export const policyRepo = useDatabase() ? postgres.policyRepo : memory.policyRepo;
export const settingsRepo = useDatabase() ? postgres.settingsRepo : memory.settingsRepo;
