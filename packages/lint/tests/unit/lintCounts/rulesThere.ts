import { join } from "node:path";
import { type DeepReadonly, freeText } from "dalbo-brands";
import { folderPathSchema } from "dalbo-limits";
import { z } from "zod";
import { lintRatchetPorts } from "#bin/oxlintAt.ts";
import { programRun } from "#bin/programRun.ts";
import { BFG_NAMED, BFG_PLUGINS } from "#src/lintCounts/bfgBase.ts";
import type { SMELLS } from "#src/lintCounts/dailyLint.ts";
import { type LintRule, lintRuleNameSchema } from "#src/lintCounts/lintCounts.contract.ts";
import { BFG_CATEGORIES, BFG_OFF } from "./bfgLeftOut.ts";

/** The rules there are to list: those bfg-mono-repo has on, and those `pnpm check` holds, by oxlint's own reading (slice-023b). */

const ROOT = folderPathSchema.parse(join(import.meta.dirname, "..", "..", "..", "..", ".."));

const registrySchema = z.array(
  z.object({
    scope: freeText("a plugin, as oxlint lists it"),
    value: freeText("a rule's own name, as oxlint lists it"),
    category: freeText("a category, as oxlint lists it"),
  }),
);
const OXLINT = join(ROOT, "node_modules/.bin/oxlint");
const listed = await programRun(OXLINT, ["--rules", "-f", "json"], { cwd: ROOT });
const REGISTRY = registrySchema.parse(JSON.parse(listed.stdout)).map((rule) => ({
  name: lintRuleNameSchema.parse(`${rule.scope.replaceAll("_", "-")}/${rule.value}`),
  plugin: rule.scope.replaceAll("_", "-"),
  category: String(rule.category),
}));

/** What `pnpm check` holds, by oxlint's own reading of its settings: eslint's are given with no plugin. */
const heldSchema = z.object({ rules: z.record(freeText("a rule, as oxlint prints it"), z.json()) });
const printed = lintRatchetPorts.configAt(ROOT, "oxlint.config.ts");
const held = heldSchema.parse(JSON.parse(printed));
export const HELD: ReadonlySet<LintRule> = new Set(
  Object.entries(held.rules)
    .filter(([, level]) => level !== "allow" && level !== "off")
    .map(([name]) => lintRuleNameSchema.parse(name.includes("/") ? name : `eslint/${name}`)),
);

export const namesIn = (
  settings: DeepReadonly<typeof BFG_NAMED | typeof SMELLS>,
): readonly LintRule[] => Object.keys(settings).map((name) => lintRuleNameSchema.parse(name));

const plugins = new Set(["eslint", ...BFG_PLUGINS]);
const categories = new Set(BFG_CATEGORIES);
export const BFG_ON: ReadonlySet<LintRule> = new Set([
  ...REGISTRY.filter(
    ({ name, plugin, category }) =>
      plugins.has(plugin) && categories.has(category) && !BFG_OFF.has(name),
  ).map(({ name }) => name),
  ...namesIn(BFG_NAMED),
]);
