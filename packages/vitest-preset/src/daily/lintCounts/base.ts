// From bfg-mono-repo, packages/config/oxlint-config/src/base.ts at 7ce6e0de0, as it is there (slice-023b).
import type { DummyRuleMap, ExternalPluginEntry, OxlintConfig, OxlintOverride } from "oxlint";
import type { Glob } from "./byFolder/packageLint.ts";

/**
 * The repo's shared lint (the root's .oxlintrc.json and .oxlintrc.closed-sets.json until
 * slice-254's piece C): every package's code is held to these, the style guide's limits added from
 * the limits package (limitRules.ts), each package's presets and own overrides after (compose.ts).
 */

/**
 * The closed-set checks' rules (docs/design-notes/closed-set-checks.md), from game-testing's
 * plugin.
 */
const CLOSED_SETS: OxlintOverride = {
  files: ["**/*.ts", "**/*.tsx"],
  rules: {
    "closed-sets/no-bare-brand": "error",
    "closed-sets/no-bare-closed-name": "error",
    "closed-sets/no-bare-numeric-name": "error",
    "closed-sets/no-enum-as-pattern": "error",
    "closed-sets/no-plain-schema-leaf": "error",
    "closed-sets/no-string-default": "error",
    "closed-sets/no-tag-by-reflection": "error",
    "closed-sets/no-untyped-literal-collection": "error",
    "closed-sets/no-unexplained-as-const": "error",
  },
};

/** The shared lint, with the lists the composed config adds to always there. */
interface SharedLint extends Omit<
  OxlintConfig,
  "jsPlugins" | "ignorePatterns" | "rules" | "overrides"
> {
  readonly jsPlugins: readonly ExternalPluginEntry[];
  readonly ignorePatterns: readonly Glob[];
  readonly rules: DummyRuleMap;
  readonly overrides: readonly OxlintOverride[];
}

/** The shared rules, categories and plugins; the limits are limitRules.ts's. */
const BASE: SharedLint = {
  plugins: ["typescript", "unicorn", "oxc", "import", "react", "jsx-a11y", "vitest"],
  jsPlugins: [
    "./tooling/scripts/src/lint/unwritablePlugin.ts",
    "./tooling/scripts/src/lint/packageBoundaryPlugin.ts",
    "./tooling/scripts/src/lint/namedShapesPlugin.ts",
    "./tooling/scripts/src/lint/immutablePlugin.ts",
    "./tooling/scripts/src/lint/namingPlugin.ts",
    "./tooling/scripts/src/lint/flowPlugin.ts",
    "./tooling/scripts/src/lint/parametersPlugin.ts",
    "./tooling/scripts/src/lint/commentsPlugin.ts",
    "./tooling/scripts/src/lint/processesPlugin.ts",
    "./tooling/scripts/src/lint/sitePathsPlugin.ts",
    "oxlint-plugin-complexity",
  ],
  ignorePatterns: ["dist", "dist-*", "gdist", "coverage", "storybook-static"],
  categories: {
    correctness: "error",
    suspicious: "error",
    pedantic: "error",
    perf: "error",
    style: "error",
  },
  rules: {
    "eslint/one-var": ["error", "never"],
    "unicorn/filename-case": "off",
    "vitest/prefer-to-be-truthy": "off",
    "vitest/prefer-to-be-falsy": "off",
    "eslint/id-length": "off",
    "eslint/sort-imports": "off",
    "eslint/sort-keys": "off",
    "import/no-named-export": "off",
    "typescript/consistent-type-definitions": "off",
    "unicorn/max-nested-calls": "off",
    "vitest/prefer-expect-assertions": "off",
    "unicorn/no-null": "off",
    "import/prefer-default-export": "off",
    "vitest/no-importing-vitest-globals": "off",
    "vitest/no-hooks": "off",
    "vitest/require-hook": "off",
    "eslint/func-style": ["error", "expression"],
    "import/consistent-type-specifier-style": ["error", "prefer-top-level"],
    "eslint/no-duplicate-imports": [
      "error",
      {
        allowSeparateTypeImports: true,
      },
    ],
    "eslint/capitalized-comments": "off",
    "eslint/no-ternary": "off",
    "eslint/no-magic-numbers": "off",
    "eslint/no-await-in-loop": "off",
    // zod's own name for its internals, for its declared per-schema JSON Schema hook, which a
    // schema standing in for another answers (branded-types' standInFor, slice-368b's decision 3;
    // the user, 2026-12-12: "Allow _zod in the rule (Recommended)").
    "eslint/no-underscore-dangle": ["error", { allow: ["_zod"] }],
    "oxc/no-map-spread": "off",
    "vitest/prefer-describe-function-title": "off",
    "vitest/prefer-lowercase-title": "off",
    "vitest/prefer-called-once": "off",
    "unicorn/number-literal-case": "off",
    "typescript/explicit-module-boundary-types": "error",
    "typescript/switch-exhaustiveness-check": [
      "error",
      {
        allowDefaultCaseForExhaustiveSwitch: false,
      },
    ],
    "unicorn/no-abusive-eslint-disable": "error",
    "typescript/no-explicit-any": "error",
    "typescript/no-non-null-assertion": "error",
    "typescript/consistent-type-assertions": [
      "error",
      {
        assertionStyle: "never",
      },
    ],
    "no-unreachable-loop": "error",
    "typescript/no-unnecessary-condition": "error",
    "import/no-cycle": "error",
    "import/extensions": [
      "error",
      "always",
      {
        ignorePackages: true,
      },
    ],
    "typescript/prefer-readonly-parameter-types": "off",
    "import/no-unassigned-import": [
      "error",
      {
        allow: ["@testing-library/jest-dom/vitest", "**/*.css"],
      },
    ],
    "react/react-in-jsx-scope": "off",
    "boundaries/stay-in-package": "error",
    "boundaries/entry-exported-in-tests": "error",
    "boundaries/no-pass-through-in-tests": "error",
    "named-shapes/no-unnamed-return-shape": "error",
    "immutable/inferred-readonly": "error",
    "immutable/no-assign-onto-existing": "error",
    "immutable/readonly-fields": "error",
    "naming/no-capitalised-function": "error",
    "flow/await-stands-alone": "error",
    "flow/no-await-in-condition": "error",
    "flow/calls-nest-three-deep": "error",
    "parameters/no-defaults": "error",
    "comments/time-as-plain-number": "error",
    "comments/nullable-said-in-docblock": "error",
    "comments/no-docblock-between-imports": "error",
    "processes/no-child-process": "error",
  },
  overrides: [
    {
      files: ["**/tests/e2e/**"],
      rules: {
        "vitest/prefer-importing-vitest-globals": "off",
        "vitest/consistent-test-filename": "off",
        "unicorn/prefer-dom-node-text-content": "off",
      },
    },
    {
      files: ["**/tests/**", "**/*.test.ts", "**/*.test.tsx"],
      rules: {
        "vitest/require-hook": [
          "error",
          {
            allowedFunctionCalls: [
              "vi.setConfig",
              "tester.run",
              "describeRoomEngine",
              "describeMergedRows",
              "describeInboxes",
              "describeOver",
              "describeClaims",
              "describeLogs",
              "describeSubmitters",
              "describePublished",
              "describeClearedAndWatched",
              "wholeGameProperties",
              "seedProperties",
              "gameProperties",
              "describeHonestProofs",
              "packageSchemaSuite",
              "holdHeavyRunLock",
              "describeInWorld",
            ],
          },
        ],
      },
    },
    {
      files: ["**/tests/**", "**/*.test.ts", "**/*.test.tsx", "**/*.spec.ts", "**/*.spec.tsx"],
      rules: {
        "immutable/inferred-readonly": "off",
        "immutable/readonly-fields": "off",
      },
    },
    {
      files: ["**/*.stories.test.tsx"],
      rules: {
        "import/no-namespace": "off",
      },
    },
    {
      files: ["**/tests/**", "**/*.config.ts"],
      rules: {
        "import/no-nodejs-modules": "off",
      },
    },
  ],
};

export { BASE, CLOSED_SETS };
