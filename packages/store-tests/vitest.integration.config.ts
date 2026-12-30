import { globSync } from "node:fs";
import {
  featureTags,
  featureTagsBeside,
  packageIntegrationConfig,
  PROGRAM_LIMIT_MS,
} from "dalbo-vitest-preset";
import type { ParseGherkin } from "dalbo-vitest-preset";
import { parseGherkin, quickpickle } from "quickpickle";
import { mergeConfig } from "vitest/config";
import { rowNotForThisRun } from "#tests/helpers/notForThisRun.ts";

/** Its second word is whether the text is Markdown. */
const parse: ParseGherkin = (text) => parseGherkin(text, false);

/** The stores' tests together, tests/integration, and what each store owes, tests/features: real stores on disk, no coverage (slices 031b, 062d). */
export default mergeConfig(packageIntegrationConfig(import.meta.dirname, rowNotForThisRun), {
  plugins: [quickpickle({ stepTimeout: PROGRAM_LIMIT_MS }), featureTags(parse)],
  test: {
    include: ["tests/features/**/*.feature"],
    setupFiles: globSync("tests/integration/steps/**/*.ts", {
      cwd: import.meta.dirname,
    }).toSorted(),
    // Many a scenario starts another dalbo.
    testTimeout: PROGRAM_LIMIT_MS,
    tags: featureTagsBeside(import.meta.dirname, parse),
  },
});
