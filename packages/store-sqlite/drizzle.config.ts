import { defineConfig } from "drizzle-kit";

/**
 * Writes the SQLite store's migrations from its tables, which are made from the fact schemas
 * (src/tables/sqliteTables.ts): `pnpm --filter dalbo-store-sqlite db:generate` after a fact type changes.
 */
export default defineConfig({
  dialect: "sqlite",
  schema: ["./src/tables/sqliteTables.ts"],
  out: "./src/migrations",
});
