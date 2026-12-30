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
import { stressNotForThisRun } from "#tests/helpers/sets/which/notForThisRun.ts";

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

/** STRESS-06's, on the store most repos have and on them all, where its trouble was (slice-033c, Design 15). */
const FULL = {
  "stress-on-full-sqlite-store": "sqlite",
  "stress-on-full-all-together": "all-together",
};
const FULL_STORE = "../../docs/dalbo/features/stress/full-store.feature";

const stressOn = (name: keyof typeof SETS): TestProjectInlineConfiguration => ({
  plugins: [quickpickle({ stepTimeout: LONGEST_TIMER_MS }), featureTags(parse)],
  test: {
    name,
    tags: TAGS,
    include: ["../../docs/dalbo/features/stress/*.feature"],
    exclude: [FULL_STORE],
    setupFiles: setupFilesWith([
      "tests/stress/steps/stressSteps.ts",
      "tests/stress/steps/killedSteps.ts",
      "tests/stress/steps/fullStoreSteps.ts",
    ]),
    env: { DALBO_STRESS_STORES: SETS[name] },
    testTimeout: NO_LIMIT_MS,
    hookTimeout: 60_000,
  },
});

/**
 * After all the others, never beside one, and by a gate and a number of its own: it needs more places than theirs has, and would wait
 * for good there, and all behind it.
 */
const fullStoreOn = (name: keyof typeof FULL): TestProjectInlineConfiguration => {
  const { DALBO_STRESS_FULL_AT_ONCE: many = "", DALBO_STRESS_FULL_GATE: gate = "" } = process.env;
  const others = stressOn("stress-on-sqlite-store");
  return {
    ...others,
    test: {
      ...others.test,
      name,
      include: [FULL_STORE],
      exclude: [],
      sequence: { groupOrder: 1 },
      env: {
        DALBO_STRESS_STORES: FULL[name],
        DALBO_STRESS_AT_ONCE: many,
        DALBO_STRESS_GATE: gate,
      },
    },
  };
};

const ROOT = packageRootSchema.parse(import.meta.dirname);
export default withWorkers(
  ROOT,
  "stress",
  settingsOf(
    ROOT,
    {
      reporters: ["default", "json"],
      outputFile: { json: testReportOf("stress") },
      // How many files at a time is `stress.ts`' to say, from the setting; the gate it opens holds them to it.
      projects: [
        stressOn("stress-on-sqlite-store"),
        stressOn("stress-on-evolu-store"),
        stressOn("stress-on-jsonl-fs-store"),
        stressOn("stress-on-all-together"),
        fullStoreOn("stress-on-full-sqlite-store"),
        fullStoreOn("stress-on-full-all-together"),
      ],
    },
    stressNotForThisRun,
  ),
);
