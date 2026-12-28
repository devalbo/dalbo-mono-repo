import { type LintRule, lintRuleNameSchema } from "#src/lintCounts/lintCounts.contract.ts";
import { z } from "zod";

/** What else bfg-mono-repo's shared lint says, at 7ce6e0de0 as `bfgBase.ts` is: for a test that none of its rules is missed (slice-023b). */

/** Whole categories there. Here each rule in them is named, in dailyRules.ts. */
export const BFG_CATEGORIES = ["correctness", "suspicious", "pedantic", "perf", "style"];

export const BFG_OFF: ReadonlySet<LintRule> = new Set(
  z
    .array(lintRuleNameSchema)
    .parse([
      "unicorn/filename-case",
      "vitest/prefer-to-be-truthy",
      "vitest/prefer-to-be-falsy",
      "eslint/id-length",
      "eslint/sort-imports",
      "eslint/sort-keys",
      "import/no-named-export",
      "typescript/consistent-type-definitions",
      "unicorn/max-nested-calls",
      "vitest/prefer-expect-assertions",
      "unicorn/no-null",
      "import/prefer-default-export",
      "vitest/no-importing-vitest-globals",
      "vitest/no-hooks",
      "eslint/capitalized-comments",
      "eslint/no-ternary",
      "eslint/no-magic-numbers",
      "eslint/no-await-in-loop",
      "oxc/no-map-spread",
      "vitest/prefer-describe-function-title",
      "vitest/prefer-lowercase-title",
      "vitest/prefer-called-once",
      "unicorn/number-literal-case",
      "typescript/prefer-readonly-parameter-types",
      "react/react-in-jsx-scope",
    ]),
);
