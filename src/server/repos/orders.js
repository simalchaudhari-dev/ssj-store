import { useDatabase } from "./mode";
import * as memory from "./memory/orders";
import * as postgres from "./pg/orders";

/* Picks Postgres or in-memory storage (see ./mode.js). Services import from here only. */
export const orderRepo = useDatabase() ? postgres.orderRepo : memory.orderRepo;
