import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { vitestRunSchema } from "#src/tags/kinds.contract.ts";

/**
 * slice-047a: the words a check is described by, each set a brand over an enum. By cl-albo1, 2026-12-26. In
 * `packages/vitest-preset/src/daily/`, beside `checkList.contract.ts`, whose rows are of this shape.
 */

/** The root's commands that run checks. In place of slice-038a's `checkScriptSchema`, the same words. Branded, as each set here is: `stress` is a check, a command and a kind of test. */
export const checkCommandSchema = defaultBranded(
  "DevCheckCommand",
  z.enum(["check", "check:all", "quick", "daily", "stress"]),
).schema();
export type CheckCommand = Inferred<typeof checkCommandSchema>;
/** One as it's written in our own code. */
export type CheckCommandWord = z.input<typeof checkCommandSchema>;

/** What a check looks at (devalbo, 2026-12-26: "what's under review?"). An idea and a design are too, by readers and the contract check, before there's a branch. */
export const underReviewSchema = defaultBranded(
  "DevCheckUnderReview",
  z.enum([
    "source-code",
    "package-and-folder-layout",
    "test-suite",
    "whole-repo",
    "change-itself",
    "running-program",
  ]),
).schema();

/** What its result is held to: a rule, or a list beside the code of what's let by. slice-047f adds an earlier run. */
export const heldToSchema = defaultBranded(
  "DevCheckHeldTo",
  z.enum(["fixed-rule", "approved-list"]),
).schema();

/** A moon task `quick` needs and nobody reads: not a check, so it's in no row, no command's list and no `dev-checks.json`. */
export const quickStepSchema = defaultBranded("QuickStep", z.enum(["contract"])).schema();
export type QuickStep = Inferred<typeof quickStepSchema>;

const nameSchema = defaultBranded(
  "CheckListName",
  z.string().regex(/^[a-z]+(?:-[a-z]+)*$/u),
).schema();
/** For a person, in a line: what it finds wrong. */
const checkForSchema = defaultBranded("CheckFor", z.string().min(1).max(120)).schema();

/** One command that runs a check. The daily's says which run of Vitest it has by it, in the one word, so neither can be said without the other. */
export const runByCommandSchema = z.union([
  checkCommandSchema.exclude(["daily"]),
  z.strictObject({ daily: vitestRunSchema }),
]);

export const checkRowSchema = z.strictObject({
  /** Its moon task's name. */
  name: nameSchema,
  for: checkForSchema,
  underReview: underReviewSchema,
  heldTo: heldToSchema,
  /** Which commands run it: one at least, so a row that says none doesn't compile. */
  runs: z.tuple([runByCommandSchema], runByCommandSchema).readonly(),
});
export type CheckRow = z.input<typeof checkRowSchema>;

/** For a person: the step a command comes before, and what can still be wrong once it has passed. */
const stepFreeTextSchema = defaultBranded("DevCheckStepText", z.string().min(1).max(120)).schema();
export const thoroughnessSchema = z.strictObject({
  before: stepFreeTextSchema,
  stillAtRisk: stepFreeTextSchema,
});
export type Thoroughness = z.input<typeof thoroughnessSchema>;
