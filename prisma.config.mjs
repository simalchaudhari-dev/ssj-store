import "dotenv/config";
import { defineConfig } from "prisma/config";

/*
 * Prisma CLI configuration (migrations, seed, generate).
 * The CLI uses DIRECT_URL (Supabase SESSION pooler, port 5432). The running app uses DATABASE_URL (transaction pooler).
 * The fallback keeps `prisma generate` working on machines that have no database variables (e.g. a build server).
 */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON prisma/seed.mjs",
  },
  datasource: {
    url: process.env.DIRECT_URL || process.env.DATABASE_URL || "postgresql://placeholder:placeholder@localhost:5432/placeholder",
  },
});
