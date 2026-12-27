import { counted, defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * slice-023b: oxlint's own rules, counted with the dailies. By cl-albo1, 2026-12-24, from the plan devalbo approved
 * 2026-12-22 (Design 4). In `packages/lint/src/lintCounts/` since slice-023b1, which holds them.
 */

/** A rule by its full name, as oxlint has it: `eslint/max-params`. */
export const lintRuleNameSchema = defaultBranded(
  "LintRuleName",
  z.string().regex(/^[a-z@][\w@-]*\/[a-z][\w-]*$/u),
).schema();
export type LintRule = Inferred<typeof lintRuleNameSchema>;
/** `<package>/src/<folder>`, `<package>/src` for a file straight in it, `<package>/tests` and the like; `<package>` alone for a file straight in the package. */
export const lintFolderSchema = defaultBranded(
  "LintFolder",
  z.string().regex(/^[a-z][a-z-]*(?:\/(?:src(?:\/[\w-]+)?|bin|scripts|shared-test|tests))?$/u),
).schema();
/** `layout`: putting it right changes only blank lines, braces, or the order or grouping of statements. Else `design`. */
export const ruleMarkSchema = z.enum(["design", "layout"]);

/** Every rule the dailies turn on, by name and never by category, so an upgrade adds none unseen. */
export const dailyRuleSchema = z.strictObject({ rule: lintRuleNameSchema, mark: ruleMarkSchema });
export type DailyRule = Inferred<typeof dailyRuleSchema>;

const warnings = counted("how many warnings", z.number().int().nonnegative());
/** What `lint-dailies` prints, one JSON object, kept in the day's file. Every key in byte order. */
export const dailyLintCountsSchema = z.strictObject({
  oxlintVersion: defaultBranded("OxlintVersion", z.string().regex(/^\d+\.\d+\.\d+$/u)).schema(),
  rulesRun: counted("how many rules oxlint ran", z.number().int().positive()),
  /** Each design rule with a warning, then by folder. */
  design: z.record(
    lintRuleNameSchema,
    z.record(
      lintFolderSchema,
      counted("how many warnings, one or more", z.number().int().positive()),
    ),
  ),
  /** Every layout rule's, one number. */
  layoutTotal: warnings,
});
export type DailyLintCounts = Inferred<typeof dailyLintCountsSchema>;
/**
 * Exits 0 with the object, whatever it counted. 2, nothing printed, when oxlint couldn't run, its output didn't parse, or
 * the rules it ran aren't as many as the list has: without `--type-aware` some don't run, and oxlint says nothing.
 */
