import { quickpickle } from "quickpickle";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      reporter: ["text"],
      thresholds: { 100: true },
    },
    projects: [
      { test: { name: "unit", include: ["tests/**/*.test.ts"] } },
      {
        // The commands' contracts, run on the real binary (slice-002a3). The steps, and the relay
        // they serve, load for these alone. `@e2e` scenarios need git: slice-002e runs them.
        // `@designed` and `@by-hand` have no code to run yet (the Gherkin style guide's rule 9).
        plugins: [
          quickpickle({ skipTags: ["@e2e", "@designed", "@by-hand"], stepTimeout: 60_000 }),
        ],
        test: {
          name: "features",
          include: ["../../docs/dalbo/features/**/*.feature"],
          setupFiles: ["tests/integration/steps.ts"],
          testTimeout: 120_000,
        },
      },
    ],
  },
});
