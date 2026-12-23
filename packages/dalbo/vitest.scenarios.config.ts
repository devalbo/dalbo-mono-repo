import { join } from "node:path";
import {
  featureTags,
  type ParseGherkin,
  settingsOf,
  setupFilesWith,
  tagsOfFeatures,
  testReportOf,
} from "dalbo-vitest-preset";
import { parseGherkin, quickpickle } from "quickpickle";
import type { TestProjectInlineConfiguration } from "vitest/config";

/**
 * The commands' contracts, the scenarios, run on the real binary (slice-002a3), a set for each
 * store, `kind` (slice-003a1, Design 1): its project named for the store it runs on, so a failure
 * says which (`scenarios-on-…`, `features-…` until slice-003a2a; devalbo: "use the store-based names"). No
 * coverage: only unit tests count toward it (slice-014). `@e2e` scenarios need git: slice-002e runs
 * them. `@designed` and `@by-hand` have no code to run yet (the Gherkin style guide's rule 9).
 * `@parity`, a scenario about the pair or one store alone, runs in the parity set only: skipped by
 * the steps (storeSteps.ts), as the projects share one transform of each feature, so one skip list.
 */
const SET_NAMES = {
  sqlite: "scenarios-on-sqlite-store",
  evolu: "scenarios-on-evolu-store",
  "jsonl-fs": "scenarios-on-jsonl-fs-store",
  parity: "scenarios-on-paired-stores",
} as const;

const FEATURES = join(import.meta.dirname, "..", "..", "docs", "dalbo", "features");
/** Given to the preset, which hasn't quickpickle. Its second word is whether the text is Markdown. */
const parse: ParseGherkin = (text) => parseGherkin(text, false);
const TAGS = tagsOfFeatures(FEATURES, parse);

const featureSet = (kind: keyof typeof SET_NAMES): TestProjectInlineConfiguration => ({
  plugins: [
    quickpickle({ skipTags: ["@e2e", "@designed", "@by-hand"], stepTimeout: 60_000 }),
    featureTags(parse),
  ],
  test: {
    name: SET_NAMES[kind],
    tags: TAGS,
    include: ["../../docs/dalbo/features/**/*.feature"],
    setupFiles: setupFilesWith([
      "tests/integration/steps/steps.ts",
      "tests/integration/steps/storeSteps.ts",
      "tests/integration/steps/storeVersionSteps.ts",
      "tests/integration/steps/jsonStoreSteps.ts",
      "tests/integration/steps/sliks/oldRowsSteps.ts",
      "tests/integration/steps/secretsScan/secretsScanBuildSteps.ts",
      "tests/integration/steps/secretsScan/secretsScanSteps.ts",
      "tests/integration/steps/secretsScan/secretsScanSaid.ts",
      "tests/integration/steps/commitMsgSteps.ts",
      "tests/integration/steps/records/locksSteps.ts",
      "tests/integration/steps/records/checkpointSteps.ts",
      "tests/integration/steps/sliks/sliksSteps.ts",
      "tests/integration/steps/sliks/pagesSteps.ts",
      "tests/integration/steps/sliks/migrateSteps.ts",
      "tests/integration/steps/sliks/exportSteps.ts",
      "tests/integration/steps/sliks/txSteps.ts",
      "tests/integration/steps/sliks/pollHookSteps.ts",
      "tests/integration/steps/sliks/contractSteps.ts",
      "tests/integration/steps/sliks/flagSteps.ts",
      "tests/integration/steps/storeHeld/heldSteps.ts",
      "tests/integration/steps/storeHeld/freshSteps.ts",
      "tests/integration/steps/storeHeld/makingSteps.ts",
      "tests/integration/steps/storeHeld/atOnceSteps.ts",
      "tests/integration/steps/storeHeld/unwritableSteps.ts",
      "tests/integration/steps/failed/failedSteps.ts",
    ]),
    env: { DALBO_FEATURE_STORE: kind },
    testTimeout: 120_000,
  },
});

export default settingsOf(import.meta.dirname, {
  reporters: ["default", "json"],
  outputFile: { json: testReportOf("scenarios") },
  projects: [
    featureSet("sqlite"),
    featureSet("evolu"),
    featureSet("jsonl-fs"),
    featureSet("parity"),
  ],
});
