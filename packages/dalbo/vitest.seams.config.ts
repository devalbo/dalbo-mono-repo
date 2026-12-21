import { packageSeamsConfig } from "dalbo-vitest-preset";
import { mergeConfig } from "vitest/config";

/**
 * dalbo's seam checks, tests/seams, no coverage (slice-012f, answer 14): each port's fake and its
 * Node adapter held to one set of cases. They're the verifier's half; until they're merged in, the
 * run passes with none (cl-vk7, slice-012f part 0), a line the build's reconciliation takes out.
 */
export default mergeConfig(packageSeamsConfig(import.meta.dirname), {
  test: { passWithNoTests: true },
});
