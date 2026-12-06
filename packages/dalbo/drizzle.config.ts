import { defineConfig } from "drizzle-kit";

/**
 * Writes the SQLite store's migrations from its tables, which are made from the fact schemas
 * (src/facts/sqliteTables.ts): `pnpm --filter dalbo db:generate` after a fact type changes.
 */
export default defineConfig({
  dialect: "sqlite",
  schema: ["./src/facts/sqliteTables.ts"],
  out: "./src/facts/migrations",
});
