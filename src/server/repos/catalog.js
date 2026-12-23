import { useDatabase } from "./mode";
import * as memory from "./memory/catalog";
import * as postgres from "./pg/catalog";

/* Picks Postgres or in-memory storage (see ./mode.js). Services import from here only. */
export const categoryRepo = useDatabase() ? postgres.categoryRepo : memory.categoryRepo;
export const productRepo = useDatabase() ? postgres.productRepo : memory.productRepo;
