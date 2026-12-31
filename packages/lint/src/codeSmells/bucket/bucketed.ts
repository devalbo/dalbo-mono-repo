import { z } from "zod";
import type { LintMeasured } from "#src/codeSmells/lintRatchet/lintRatchet.contract.ts";
import { calledNameSchema, type LintBucketed, lintBucketedSchema } from "./bucket.contract.ts";

/**
 * The rules some of whose finds are for later (slice-023k), each with what lets those by. `lint-counts.approved.json` has the same at `measured.forLater`, so one put
 * in here, or an option widened, is refused until there's an approval of it.
 */

/** What a scenario's step file calls outside any test, by Gherkin's own names. */
const STEPS = ["Given", "When", "Then", "Before", "After"];
/** What it calls at its top: those, and quickpickle's own line for the object a scenario's steps share. */
const TOP_CALLS = [...STEPS, "setWorldConstructor"];
const APPROVED_BY = {
  approver: "devalbo",
  at: "2026-12-27T12:00:00.000Z",
  asked: "slice-023k, and then these four rules with what lets some of their finds by",
  words:
    '"don\'t turn the rules off, just put them into a different bucket for later analysis"; and of these four, "i think the patterns you\'ve listed make sense"',
};

export const BUCKETED: readonly LintBucketed[] = z.array(lintBucketedSchema).parse([
  {
    rule: "eslint/new-cap",
    letBy: { capIsNewExceptions: STEPS },
    laterFor: { is: "scenario-style" },
    why: "a step's name is a capital, by Gherkin's own way; a function of ours by one of these names is let by too",
    approvedBy: APPROVED_BY,
  },
  {
    rule: "vitest/require-hook",
    letBy: { allowedFunctionCalls: TOP_CALLS },
    laterFor: { is: "scenario-style" },
    why: "a step is given its code outside any test, and so is the object that its scenario's steps share; a function of ours by one of these names is let by too",
    approvedBy: {
      approver: "devalbo",
      at: "2026-12-29T16:57:58.036Z",
      asked:
        "may cl-rp1 add `setWorldConstructor` to the names `vitest/require-hook` allows, and lower the limits for dalbo and lint to match (ask 60)",
      words: "yes",
    },
  },
  {
    rule: "vitest/no-standalone-expect",
    letBy: { additionalTestBlockFunctions: STEPS },
    laterFor: { is: "scenario-style" },
    why: "a step is where a scenario expects; a function of ours by one of these names is let by too",
    approvedBy: APPROVED_BY,
  },
  {
    rule: "vitest/valid-expect",
    letBy: { maxArgs: 2 },
    laterFor: {
      is: "junk-drawer",
      toLookAt:
        "whether what's given to `expect` after the value, the words it fails with, is our style in every test",
    },
    why: "what's given to expect after the value is the words it fails with",
    approvedBy: APPROVED_BY,
  },
]);

/** A rule's options, as oxlint takes them. */
export type RuleOptions = readonly LintMeasured["designRules"][LintBucketed["rule"]][];

const namedSchema = z.record(calledNameSchema, z.json());
type RuleOption = RuleOptions[number];
/** Names let by are added to the rule's own: in their place, they'd have what it lets by for good found again. */
const besides = (own: RuleOption | undefined, more: RuleOption): RuleOption =>
  Array.isArray(own) && Array.isArray(more) ? [...own, ...more] : more;

/** A rule's options with what lets some of its finds by put in the first, where oxlint has a rule's named ones. */
export const withLetBy = (
  [named, ...rest]: RuleOptions,
  letBy: LintBucketed["letBy"],
): RuleOptions => {
  const own = new Map(Object.entries(namedSchema.parse(named ?? {})));
  const more = Object.entries(namedSchema.parse(letBy)).map(([name, option]) => [
    name,
    besides(own.get(name), option),
  ]);
  return [namedSchema.parse(Object.fromEntries([...own, ...more])), ...rest];
};

/** `options` as they are, or with what lets by those of `rule` that are for later. */
export const optionsLetBy = (rule: LintBucketed["rule"], options: RuleOptions): RuleOptions =>
  BUCKETED.filter((one) => one.rule === rule).reduce(
    (so, { letBy }) => withLetBy(so, letBy),
    options,
  );
