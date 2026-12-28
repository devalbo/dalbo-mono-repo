import { countsOf, shownWords } from "dalbo-brands";
import { z } from "zod";
import { failing, passing, unable } from "#src/report.ts";
import {
  type CategoriesHeld,
  type HeldSource,
  lintCategorySchema,
  type LintConfig,
  type LintRule,
  lintRuleSchema,
  ruleOffWordSchema,
  type RuleSetting,
  type RulesOffIn,
  type SwitchedOffFound,
  switchedOffFoundSchema,
} from "./switchedOff.contract.ts";

/** What an oxlint config of ours turns off, where its text says so, and the three categories held (slice-040, Design 1). */

const isOff = (setting: RuleSetting) =>
  ruleOffWordSchema.safeParse(Array.isArray(setting) ? setting[0] : setting).success;

/** Each rule at `off`, once for each place that sets it so. */
const offIn = ({ rules, overrides = [] }: LintConfig): readonly LintRule[] =>
  [rules, ...overrides.map((one) => one.rules)].flatMap((some) =>
    Object.entries(some ?? {})
      .filter(([, setting]) => isOff(setting))
      .map(([rule]) => lintRuleSchema.parse(rule)),
  );

/** Each line that names the rule, as no part of a longer name; those that turn it off there first. */
const linesNaming = (rule: LintRule, text: HeldSource["text"]) => {
  const name = `(?<![\\w/@-])${rule.replaceAll(/[$()*+.?[\\\]^{|}]/gu, String.raw`\$&`)}(?![\\w/-])`;
  const off = String.raw`["']?\s*:\s*\[?\s*(?:["'](?:off|allow)["']|0\b)`;
  const linesOf = (pattern: RegExp["source"]) =>
    [...text.matchAll(new RegExp(pattern, "gu"))].map(
      ({ index }) => text.slice(0, index).split("\n").length,
    );
  const turnedOff = linesOf(name + off);
  return turnedOff.length > 0 ? turnedOff : linesOf(name);
};

export const rulesOffIn: RulesOffIn = (config, { file, text }) => {
  const found: SwitchedOffFound[] = [];
  const unnamed: LintRule[] = [];
  for (const [rule, times] of Map.groupBy(offIn(config), (one) => one)) {
    const lines = linesNaming(rule, text);
    if (lines.length === 0) unnamed.push(rule);
    else
      for (const at of times.keys())
        found.push(
          switchedOffFoundSchema.parse({
            is: "listable",
            file,
            line: lines[at] ?? lines.at(-1),
            what: { kind: "lint-rule-off", rule },
          }),
        );
  }
  return unnamed.length === 0
    ? { is: "read", found }
    : {
        is: "not-in-text",
        report: unable(
          unnamed.map((rule) =>
            shownWords(
              `✗ ${file}: it turns ${rule} off, and its text doesn't name it: write the rule there, where it can be read`,
            ),
          ),
        ),
      };
};

/** The three categories the root's own config has at `error`. */
const HELD = z.array(lintCategorySchema).parse(["correctness", "suspicious", "pedantic"]);

export const categoriesHeld: CategoriesHeld = ({ categories = {} }) => {
  const lowered = HELD.filter((name) => categories[name] !== "error");
  return lowered.length === 0
    ? passing(shownWords(`${HELD.join(", ")}: each at error`), [])
    : failing(
        lowered.map((name) =>
          shownWords(
            `✗ oxlint.config.ts: ${name} is at ${String(categories[name] ?? "no level")}: it's held at error, and no row allows less`,
          ),
        ),
        countsOf(
          lowered.map((name) => ({ of: `category-lowered/${name}`, in: "oxlint.config.ts" })),
          false,
        ),
      );
};
