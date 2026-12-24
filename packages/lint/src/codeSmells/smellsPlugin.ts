/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/smellsPlugin.ts at 7ce6e0de0. */
import { definePlugin } from "@oxlint/plugins";
import type { Rule } from "@oxlint/plugins";
import { nearFileCapRule, nearFunctionCapRule } from "./capSmells.ts";
import { lintDisableRule, mutableRule, tsSuppressionRule } from "./commentSmells.ts";
import type { Smell } from "./smells.ts";
import { PLUGIN_NAME } from "./smells.ts";
import {
  deepImportRule,
  defaultExportRule,
  folderReachRule,
  handNarrowingRule,
  letRule,
  parentImportRule,
  strayReExportRule,
  subfolderImportRule,
} from "./sourceSmells.ts";
import { aaaCrowdedRule, noAaaRule } from "./testSmells.ts";
import {
  anyRule,
  asConstRule,
  castRule,
  looseShapeRule,
  nonNullRule,
  rawTypeRule,
  satisfiesRule,
  unknownRule,
  untypedArgumentRule,
} from "./typeSmells.ts";

/**
 * code-smells' oxlint plugin (roadmap slice-221; the user, 2026-11-17: "i'd think a linter or oxfmt
 * would be able to help with a lot of these pattern checks"): one rule per smell, named for it, so
 * oxlint finds each site off the syntax tree and the check counts what it reports. Turned on only
 * in tooling/code-smells.oxlintrc.json; no disable comment names these rules, so none hides a site.
 */

const RULES: Readonly<Record<Smell, Rule>> = {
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
  "stray-re-export": strayReExportRule,
  "default-export": defaultExportRule,
  let: letRule,
  "raw-type": rawTypeRule,
  "hand-narrowing": handNarrowingRule,
  "aaa-crowded": aaaCrowdedRule,
  "no-aaa": noAaaRule,
  "near-file-cap": nearFileCapRule,
  "near-function-cap": nearFunctionCapRule,
};

export default definePlugin({ meta: { name: PLUGIN_NAME }, rules: RULES });
