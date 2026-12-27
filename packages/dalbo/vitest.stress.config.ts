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

/**
 * A case makes all its tries in one step, and tells of each: the suite's two minutes with nothing done are what stop it,
 * and each command's own bound, never the case's length (slice-031h2, Design 12). A step's limit is a timer whatever it's
 * given, 0 too, so it's the longest a timer takes.
 */
const NO_LIMIT_MS = 0;
const LONGEST_TIMER_MS = 2 ** 31 - 1;

const SETS = {
  "stress-on-sqlite-store": "sqlite",
  "stress-on-evolu-store": "evolu",
  "stress-on-jsonl-fs-store": "jsonl-fs",
  "stress-on-all-together": "all-together",
} as const;

const stressOn = (name: keyof typeof SETS): TestProjectInlineConfiguration => ({
  plugins: [quickpickle({ stepTimeout: LONGEST_TIMER_MS }), featureTags(parse)],
  test: {
    name,
    tags: TAGS,
    include: ["../../docs/dalbo/features/stress/*.feature"],
    setupFiles: setupFilesWith([
      "tests/stress/steps/stressSteps.ts",
      "tests/stress/steps/killedSteps.ts",
    ]),
    env: { DALBO_STRESS_STORES: SETS[name] },
    testTimeout: NO_LIMIT_MS,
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
