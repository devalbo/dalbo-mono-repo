import { quickpickle } from "quickpickle";
import { defineConfig, type TestProjectInlineConfiguration } from "vitest/config";

/**
 * A set of the commands' contracts, run on the real binary (slice-002a3) with one store, `kind`
 * (slice-003a1, Design 1): its project named for it, so a failure says which. The steps, and the
 * relay they serve, load for these alone. `@e2e` scenarios need git: slice-002e runs them.
 * `@designed` and `@by-hand` have no code to run yet (the Gherkin style guide's rule 9). `@parity`,
 * a scenario about the pair or one store alone, runs in the parity set only: skipped by the steps
 * (storeSteps.ts), as the projects share one transform of each feature, so one skip list.
 */
const featureSet = (kind: "sqlite" | "evolu" | "parity"): TestProjectInlineConfiguration => ({
  plugins: [quickpickle({ skipTags: ["@e2e", "@designed", "@by-hand"], stepTimeout: 60_000 })],
  test: {
    name: `features-${kind}`,
    include: ["../../docs/dalbo/features/**/*.feature"],
    setupFiles: [
      "tests/integration/steps.ts",
      "tests/integration/storeSteps.ts",
      "tests/integration/storeVersionSteps.ts",
    ],
    env: { DALBO_FEATURE_STORE: kind },
    testTimeout: 120_000,
  },
});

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
      featureSet("sqlite"),
      featureSet("evolu"),
      featureSet("parity"),
    ],
  },
});
