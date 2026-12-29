import { globSync } from "node:fs";
import {
  featureTags,
  featureTagsBeside,
  packageIntegrationConfig,
  type ParseGherkin,
  PROGRAM_LIMIT_MS,
} from "dalbo-vitest-preset";
import { parseGherkin, quickpickle } from "quickpickle";
import { mergeConfig } from "vitest/config";

/** Its second word is whether the text is Markdown. */
const parse: ParseGherkin = (text) => parseGherkin(text, false);

/** What version control owes, tests/features, held to git itself, on repos made in a throwaway folder: no coverage (slice-066, Design 12). */
export default mergeConfig(packageIntegrationConfig(import.meta.dirname), {
  plugins: [quickpickle({ stepTimeout: PROGRAM_LIMIT_MS }), featureTags(parse)],
  test: {
    include: ["tests/features/**/*.feature", "tests/integration/**/*.test.ts"],
    setupFiles: globSync("tests/integration/steps/**/*.ts", {
      cwd: import.meta.dirname,
    }).toSorted(),
    // Each scenario starts git many times.
    testTimeout: PROGRAM_LIMIT_MS,
    tags: featureTagsBeside(import.meta.dirname, parse),
  },
});
