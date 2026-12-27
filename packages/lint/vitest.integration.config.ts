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

/** The real tools over the fixtures, tests/integration, and the commands' outcomes, tests/features: no coverage (slices 023a, 023h). */
export default mergeConfig(packageIntegrationConfig(import.meta.dirname), {
  plugins: [quickpickle({ stepTimeout: PROGRAM_LIMIT_MS }), featureTags(parse)],
  test: {
    include: ["tests/features/**/*.feature"],
    setupFiles: ["tests/integration/steps/countsSteps.ts"],
    // Each scenario starts a program.
    testTimeout: PROGRAM_LIMIT_MS,
    tags: featureTagsBeside(import.meta.dirname, parse),
  },
});
