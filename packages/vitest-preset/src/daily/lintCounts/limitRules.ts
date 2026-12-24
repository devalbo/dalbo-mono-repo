// From bfg-mono-repo, packages/config/oxlint-config/src/limitRules.ts at 7ce6e0de0, as it is there (slice-023b).
import type { Limits } from "@brute-force-games/limits";
import type { DummyRuleMap } from "oxlint";

/**
 * The lint's rules for the style guide's limits (code-style-rule-36; roadmap slice-257), each set
 * from `limits`: the shared ones, or a package's own with its overrides on top. A folder's entries
 * are folder-sizes', not the lint's.
 */
const limitRules = (limits: Limits): DummyRuleMap => ({
  "eslint/max-lines": ["error", { max: limits.fileLines }],
  "eslint/max-lines-per-function": ["error", { max: limits.functionLines }],
  "eslint/max-statements": ["error", { max: limits.statements }],
  "import/max-dependencies": ["error", { max: limits.imports }],
  "eslint/max-params": ["error", { max: limits.parameters }],
  "vitest/max-expects": ["error", { max: limits.assertions }],
  "complexity/complexity": [
    "error",
    { cyclomatic: limits.complexity, cognitive: limits.cognitiveComplexity, minLines: 0 },
  ],
});

export { limitRules };
