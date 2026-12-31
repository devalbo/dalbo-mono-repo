import { join } from "node:path";
import {
  featureTags,
  packageRootSchema,
  type ParseGherkin,
  settingsOf,
  tagsOfFeatures,
  testReportOf,
  withWorkers,
} from "dalbo-vitest-preset";
import { durationMsSchema } from "dalbo-facts";
import { parseGherkin, quickpickle } from "quickpickle";

/**
 * A person's goal, over several commands and real git (slice-078): `pnpm e2e`, and each daily, never `pnpm check`. In throwaway folders, with
 * nothing of whoever runs it but Node, pnpm and git.
 */

const FEATURES = join(import.meta.dirname, "..", "..", "docs", "dalbo", "features", "e2e");
/** Given to the preset, which hasn't quickpickle. Its second word is whether the text is Markdown. */
const parse: ParseGherkin = (text) => parseGherkin(text, false);

/**
 * An install takes as long as what it has to download: what stops one that hangs is the suite's own two minutes with nothing more said (slice-031h2,
 * Design 12), and never a length. A step's limit is a timer whatever it's given, 0 too, so it's the longest a timer takes.
 */
const NO_LIMIT_MS = durationMsSchema.parse(0);
const LONGEST_TIMER_MS = durationMsSchema.parse(2 ** 31 - 1);

const ROOT = packageRootSchema.parse(import.meta.dirname);
export default withWorkers(ROOT, "e2e", {
  ...settingsOf(ROOT, {
    name: "e2e",
    tags: tagsOfFeatures(FEATURES, parse),
    include: ["../../docs/dalbo/features/e2e/*.feature"],
    setupFiles: ["tests/e2e/steps/strangerSteps.ts"],
    testTimeout: NO_LIMIT_MS,
    hookTimeout: 60_000,
    reporters: ["default", "json"],
    outputFile: { json: testReportOf("e2e") },
  }),
  plugins: [quickpickle({ stepTimeout: LONGEST_TIMER_MS }), featureTags(parse)],
});
