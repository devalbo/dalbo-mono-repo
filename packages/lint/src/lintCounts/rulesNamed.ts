import type { ShownWords } from "dalbo-brands";
import { type LintRule, lintRuleNameSchema } from "./lintCounts.contract.ts";

/** Rules written as a list a person reads: each plugin, and the names of its own with a space between (slice-023b). */
export const rulesNamed = (
  byPlugin: Readonly<Record<PropertyKey, ReturnType<ShownWords["trim"]>>>,
): readonly LintRule[] =>
  Object.entries(byPlugin).flatMap(([plugin, names]) =>
    names
      .trim()
      .split(/\s+/u)
      .map((name) => lintRuleNameSchema.parse(`${plugin}/${name}`)),
  );
