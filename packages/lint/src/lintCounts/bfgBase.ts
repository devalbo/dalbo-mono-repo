import { z } from "zod";
import { type LintRule, lintRuleNameSchema } from "./lintCounts.contract.ts";

/**
 * From bfg-mono-repo, packages/config/oxlint-config/src/base.ts and limitRules.ts at 7ce6e0de0, fitted (slice-023b):
 * its shared lint's plugins and categories, the rules it turns off, and the settings it gives those it has on. Its own
 * plugins' rules are slice-023d's. What `pnpm check` holds is left out where the rules are turned on, not here.
 */

const pluginSchema = z.enum([
  "typescript",
  "unicorn",
  "oxc",
  "import",
  "react",
  "jsx-a11y",
  "vitest",
]);
export const BFG_PLUGINS = pluginSchema.options;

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

/** The rules it turns on by name, each with its settings, none for a rule taken as it is. */
export const BFG_NAMED = {
  "eslint/one-var": ["never"],
  "eslint/func-style": ["expression"],
  "import/consistent-type-specifier-style": ["prefer-top-level"],
  "eslint/no-duplicate-imports": [{ allowSeparateTypeImports: true }],
  // zod's own name for its internals (bfg's slice-368b).
  "eslint/no-underscore-dangle": [{ allow: ["_zod"] }],
  "typescript/explicit-module-boundary-types": [],
  "typescript/switch-exhaustiveness-check": [{ allowDefaultCaseForExhaustiveSwitch: false }],
  "unicorn/no-abusive-eslint-disable": [],
  "typescript/no-explicit-any": [],
  "typescript/no-non-null-assertion": [],
  "typescript/consistent-type-assertions": [{ assertionStyle: "never" }],
  "eslint/no-unreachable-loop": [],
  "typescript/no-unnecessary-condition": [],
  "import/no-cycle": [],
  "import/extensions": ["always", { ignorePackages: true }],
  "import/no-unassigned-import": [],
  // In tests alone, there and here.
  "vitest/require-hook": [],
  // limitRules.ts's, at the numbers of its limits package.
  "import/max-dependencies": [{ max: 10 }],
  "vitest/max-expects": [{ max: 5 }],
  "complexity/complexity": [{ cyclomatic: 10, cognitive: 10, minLines: 0 }],
};
