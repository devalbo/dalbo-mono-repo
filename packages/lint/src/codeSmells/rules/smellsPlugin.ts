/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/smellsPlugin.ts at 7ce6e0de0. */
import { definePlugin } from "@oxlint/plugins";
import type { Plugin, Rule } from "@oxlint/plugins";
import { nearFileCapRule, nearFunctionCapRule } from "./capSmells.ts";
import { lintDisableRule, mutableRule, tsSuppressionRule } from "./commentSmells.ts";
import type { Smell } from "#src/codeSmells/codeSmells.contract.ts";
import {
  deepImportRule,
  folderReachRule,
  parentImportRule,
  strayReExportRule,
  subfolderImportRule,
} from "./importSmells.ts";
import type { ManifestAt } from "./manifests.ts";
import { PLUGIN_NAME } from "./smells.ts";
import { defaultExportRule, handNarrowingRule, letRule } from "./sourceSmells.ts";
import { aaaCrowdedRule, noAaaRule } from "./testSmells.ts";
import {
  anyRule,
  asConstRule,
  castRule,
  looseShapeRule,
  nonNullRule,
  satisfiesRule,
  unknownRule,
  untypedArgumentRule,
} from "./typeSmells.ts";

/**
 * code-smells' oxlint plugin (roadmap slice-221; the user, 2026-11-17: "i'd think a linter or oxfmt
 * would be able to help with a lot of these pattern checks"): one rule per smell, named for it, so
 * oxlint finds each site off the syntax tree and the check counts what it reports. Turned on only
 * by oxlint.json beside this. A comment that turns the lint off would hide a site, and `naked-types` refuses each.
 */

const rulesBy = (manifestAt: ManifestAt): Readonly<Record<Smell, Rule>> => ({
  unknown: unknownRule,
  any: anyRule,
  satisfies: satisfiesRule,
  cast: castRule,
  "as-const": asConstRule,
  "non-null": nonNullRule,
  "ts-suppression": tsSuppressionRule,
  "lint-disable": lintDisableRule,
  "loose-shape": looseShapeRule,
  mutable: mutableRule,
  "untyped-argument": untypedArgumentRule,
  "deep-import": deepImportRule,
  "folder-reach": folderReachRule,
  "parent-import": parentImportRule,
  "subfolder-import": subfolderImportRule,
  "stray-re-export": strayReExportRule(manifestAt),
  "default-export": defaultExportRule,
  let: letRule,
  "hand-narrowing": handNarrowingRule,
  "aaa-crowded": aaaCrowdedRule,
  "no-aaa": noAaaRule,
  "near-file-cap": nearFileCapRule(manifestAt),
  "near-function-cap": nearFunctionCapRule(manifestAt),
});

/** The plugin, over whatever reads a package.json: Node in `bin/smellsPlugin.ts`, a test's own in the tests. */
export const smellsPluginBy = (manifestAt: ManifestAt): Plugin =>
  definePlugin({ meta: { name: PLUGIN_NAME }, rules: rulesBy(manifestAt) });
