import { availableParallelism } from "node:os";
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
 * Many dalbos at once, each case tried many times over, on each store set (slice-031e): `pnpm stress`, and each daily,
 * never `pnpm check`. A set is a project, named for its store, as the scenarios' are.
 */

const FEATURES = join(import.meta.dirname, "..", "..", "docs", "dalbo", "features", "stress");
/** Given to the preset, which hasn't quickpickle. Its second word is whether the text is Markdown. */
const parse: ParseGherkin = (text) => parseGherkin(text, false);
const TAGS = tagsOfFeatures(FEATURES, parse);

/** A case makes all its tries in one step, so nothing here stops one: each command has a bound of its own. */
const A_CASE_MS = 3_600_000;

const stressOn = (name: string, stores: string): TestProjectInlineConfiguration => ({
  plugins: [quickpickle({ stepTimeout: A_CASE_MS }), featureTags(parse)],
  test: {
    name,
    tags: TAGS,
    include: ["../../docs/dalbo/features/stress/*.feature"],
    setupFiles: setupFilesWith([
      "tests/stress/steps/stressSteps.ts",
      "tests/stress/steps/killedSteps.ts",
    ]),
    env: { DALBO_STRESS_STORES: stores },
    testTimeout: A_CASE_MS,
    hookTimeout: 60_000,
  },
});

export default settingsOf(import.meta.dirname, {
  reporters: ["default", "json"],
  outputFile: { json: testReportOf("stress") },
  // A case runs two dalbos or more at a time, so this many files are at most half the machine's cores.
  maxWorkers: Math.max(1, Math.floor(availableParallelism() / 4)),
  projects: [
    stressOn("stress-on-sqlite-store", "sqlite"),
    stressOn("stress-on-evolu-store", "evolu"),
    stressOn("stress-on-jsonl-fs-store", "jsonl-fs"),
    stressOn("stress-on-all-together", "all-together"),
  ],
});
