import { join } from "node:path";
import {
  featureTags,
  packageRootSchema,
  type ParseGherkin,
  settingsOf,
  setupFilesWith,
  tagsOfFeatures,
  testReportOf,
  withWorkers,
} from "dalbo-vitest-preset";
import { parseGherkin, quickpickle } from "quickpickle";
import type { TestProjectInlineConfiguration } from "vitest/config";

/**
 * Many dalbos at once, each case tried many times over, on each store set (slice-031e): `pnpm stress`, and each daily,
 * never `pnpm check`. A set is a project, named for its store, as the scenarios' are.
 */

const FEATURES = join(import.meta.dirname, "..", "..", "docs", "dalbo", "features", "stress");
/** Given to the preset, which hasn't quickpickle. Its second word is whether the text is Markdown. */
const parse: ParseGherkin = (text) => parseGherkin(text, false);
const TAGS = tagsOfFeatures(FEATURES, parse);

/** A case makes all its tries in one step, so nothing here stops one: each command has a bound of its own. */
const A_CASE_MS = 3_600_000;

const SETS = {
  "stress-on-sqlite-store": "sqlite",
  "stress-on-evolu-store": "evolu",
  "stress-on-jsonl-fs-store": "jsonl-fs",
  "stress-on-all-together": "all-together",
} as const;

const stressOn = (name: keyof typeof SETS): TestProjectInlineConfiguration => ({
  plugins: [quickpickle({ stepTimeout: A_CASE_MS }), featureTags(parse)],
  test: {
    name,
    tags: TAGS,
    include: ["../../docs/dalbo/features/stress/*.feature"],
    setupFiles: setupFilesWith([
      "tests/stress/steps/stressSteps.ts",
      "tests/stress/steps/killedSteps.ts",
    ]),
    env: { DALBO_STRESS_STORES: SETS[name] },
    testTimeout: A_CASE_MS,
    hookTimeout: 60_000,
  },
});

const ROOT = packageRootSchema.parse(import.meta.dirname);
export default withWorkers(
  ROOT,
  "stress",
  settingsOf(ROOT, {
    reporters: ["default", "json"],
    outputFile: { json: testReportOf("stress") },
    // How many files at a time is `stress.ts`' to say, from the setting; the gate it opens holds them to it.
    projects: [
      stressOn("stress-on-sqlite-store"),
      stressOn("stress-on-evolu-store"),
      stressOn("stress-on-jsonl-fs-store"),
      stressOn("stress-on-all-together"),
    ],
  }),
);
