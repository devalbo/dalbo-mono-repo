import { defineConfig } from "drizzle-kit";

/**
 * Writes the 36 kinds' migration for the tests (slice-003a2a, part 4), from their tables
 * (tests/helpers/kindTables.ts): `pnpm exec drizzle-kit generate --config
 * tests/fixtures/drizzle.kinds.config.ts --name kinds`. Part 5 makes the kinds dalbo's, and this
 * migration its own.
 */
export default defineConfig({
  dialect: "sqlite",
  schema: ["./tests/helpers/kindTables.ts"],
  out: "./tests/fixtures/kinds-migrations",
});
