import { useDatabase } from "./mode";
import * as memory from "./memory/users";
import * as postgres from "./pg/users";
export { UniqueViolation } from "./errors";

/* Picks Postgres or in-memory storage (see ./mode.js). Services import from here only. */
export const userRepo = useDatabase() ? postgres.userRepo : memory.userRepo;
