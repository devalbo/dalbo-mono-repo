import { join } from "node:path";
import { z } from "zod";
import { type LintRule, lintRuleNameSchema } from "./lintCounts.contract.ts";

/**
 * bfg-mono-repo's own eleven plugins, in dalbo-lint (slice-023d): where each is, by its whole path, so a config that takes
 * the dailies' from another folder still finds them; and where its rules are read, where that isn't everywhere, as bfg has it.
 */

const PACKAGES = join(import.meta.dirname, "..", "..", "..");

export const OWN_PLUGINS = [
  "bin/boundariesPlugin.ts",
  "src/immutable/immutablePlugin.ts",
  "src/plugins/closedSets/closedSetsPlugin.ts",
  "src/plugins/commentsPlugin.ts",
  "src/plugins/flowPlugin.ts",
  "src/plugins/namedShapesPlugin.ts",
  "src/plugins/namingPlugin.ts",
  "src/plugins/parametersPlugin.ts",
  "src/plugins/processesPlugin.ts",
  "src/plugins/sitePathsPlugin.ts",
  "src/plugins/unwritablePlugin.ts",
].map((path) => join(PACKAGES, "lint", path));

/** The one class of ours thrown on purpose (devalbo, 2026-12-22: "yes, locks that take too long are ok to throw with a timeout"); only devalbo adds to it. */
const THROWN_LOUDLY = [{ loud: ["StoreLocked"] }];

export const OWN_NAMED = {
  "unwritable/no-throw": THROWN_LOUDLY,
  "unwritable/throw-fails-loudly": THROWN_LOUDLY,
};

/** Never in tests: a test plants what's wrong, and throws. */
export const IN_SOURCE_ALONE: readonly LintRule[] = z
  .array(lintRuleNameSchema)
  .parse([
    "immutable/inferred-readonly",
    "immutable/readonly-fields",
    "unwritable/no-throw",
    "unwritable/throw-fails-loudly",
  ]);

/** Never in dalbo-brands, which makes each brand on zod's own. */
export const NOT_IN_BRANDS = lintRuleNameSchema.parse("closed-sets/no-bare-brand");
