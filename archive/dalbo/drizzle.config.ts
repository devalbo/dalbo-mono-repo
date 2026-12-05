import { defineConfig } from "drizzle-kit";

/** Generates the SQLite store's migrations from its tables: `pnpm --filter dalbo db:generate`. */
export default defineConfig({
  dialect: "sqlite",
  schema: [
    "./src/facts/tables.ts",
    "./src/facts/coordTables.ts",
    "./src/facts/teamTables.ts",
    "./src/facts/slotTables.ts",
    "./src/facts/mergeTables.ts",
  ],
  out: "./src/facts/migrations",
});
