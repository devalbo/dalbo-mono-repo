import { defineConfig } from "oxlint";
import { BFG_PLUGINS } from "./packages/vitest-preset/src/daily/lintCounts/bfgBase.ts";
import {
  DAILY_LINT_OVERRIDES,
  DAILY_LINT_PLUGINS,
  DAILY_LINT_RULES,
} from "./packages/vitest-preset/src/daily/lintCounts/dailyLint.ts";

/**
 * The dailies' lint (slice-023b), beside `oxlint.config.ts`, which `pnpm check` runs: bfg-mono-repo's rules that the check
 * doesn't hold, its own plugins' too (slice-023d), and the smells. Warnings alone, counted by `pnpm lint-dailies` and never a gate. No category is on, so an
 * upgrade of oxlint adds no rule unseen: each is named, in dailyRules.ts.
 */
export default defineConfig({
  plugins: [...BFG_PLUGINS],
  jsPlugins: DAILY_LINT_PLUGINS,
  // A package's fixtures are made to go against a check, and are nobody's code.
  ignorePatterns: ["archive", "dist", "coverage", "/packages/*/fixtures"],
  // On by default, unless it's said.
  categories: { correctness: "off" },
  rules: DAILY_LINT_RULES,
  overrides: DAILY_LINT_OVERRIDES,
});
