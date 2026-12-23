import { defaultBranded, type Inferred } from "dalbo-brands";
import { branchNameSchema, commitSchema, filePathSchema } from "dalbo-facts";
import { z } from "zod";

/**
 * slice-044: a slice's start as a list of steps, printed for a person or run by dalbo. By cl-albo1, 2026-12-23. In
 * `packages/dalbo/src/adapters/`, beside `ports.ts`: `Code.startSlice`, which every kind of start goes through today,
 * makes the list, and one of the two `StepsDone` below takes it.
 */

/** A program a step runs, by its name alone, never a path. */
export const stepProgramSchema = defaultBranded(
  "StepProgram",
  z.string().regex(/^[a-z][a-z0-9-]*$/u),
).schema();
/** One word of a step, as the program is given it, with no shell between and so no quotes. */
export const stepWordSchema = defaultBranded(
  "StepWord",
  z.string().regex(/^[^\0\r\n]*$/u, "one line"),
).schema();

/** What a step is for. The order here is the order they're done in. */
export const startStepKindSchema = z.enum([
  "folder",
  "install",
  "branch",
  "add-plan",
  "commit-plan",
]);
export type StartStepKind = Inferred<typeof startStepKindSchema>;

/** One step: printed as a line, or run in `at` as it is. */
export const startStepSchema = z.strictObject({
  kind: startStepKindSchema,
  at: filePathSchema,
  program: stepProgramSchema,
  words: z.array(stepWordSchema),
});
export type StartStep = Inferred<typeof startStepSchema>;

/**
 * The steps of one start, each kind once and in order. `branch` is always there; a purpose subslice has no plan, so
 * neither of the plan's two; and `folder` and `install` only with `--in`.
 */
export const startStepsSchema = z
  .array(startStepSchema)
  .refine(
    (steps) =>
      steps.every(
        (step, i) =>
          i === 0 ||
          startStepKindSchema.options.indexOf(step.kind) >
            startStepKindSchema.options.indexOf(steps[i - 1]?.kind ?? step.kind),
      ),
    "each kind once, in order",
  )
  .refine((steps) => steps.some(({ kind }) => kind === "branch"), "a start makes a branch")
  .refine(
    (steps) =>
      steps.some(({ kind }) => kind === "add-plan") ===
      steps.some(({ kind }) => kind === "commit-plan"),
    "a plan added is committed",
  );
export type StartSteps = Inferred<typeof startStepsSchema>;

/** What `--in` adds to what `slice start` is asked today. */
export const startInSchema = z.strictObject({
  /** The folder to make, not there yet, or there as an earlier try left it. */
  folder: filePathSchema,
  branch: branchNameSchema,
  onto: commitSchema,
  /** The workspace's install, from its config; null for none, and then it's said. */
  install: z
    .strictObject({ program: stepProgramSchema, words: z.array(stepWordSchema) })
    .nullable(),
});
export type StartIn = Inferred<typeof startInSchema>;

export const stepSaidFreeTextSchema = defaultBranded("StepSaidFreeText", z.string()).schema();

/** What came of the list. */
export const stepsDoneSchema = z.discriminatedUnion("is", [
  /** Handed to a person: today's way, and nothing run. */
  z.strictObject({ is: z.literal("printed") }),
  /** Every step done; `already` are those an earlier try had done, and weren't done again. */
  z.strictObject({ is: z.literal("ran"), already: z.array(startStepKindSchema) }),
  /** A step failed: those after it weren't tried, no row is written, and what was made stays for the next try. */
  z.strictObject({
    is: z.literal("stopped"),
    at: startStepKindSchema,
    said: stepSaidFreeTextSchema,
  }),
]);
export type StepsDone = Inferred<typeof stepsDoneSchema>;

/** Takes the list. Two of them: one prints it, one runs it, and neither changes a word of it. */
export type DoSteps = (steps: StartSteps) => Promise<StepsDone>;

/** The refusals `--in` brings, beside every one `slice start` has today. Each has changed nothing. */
export const startInRefusalSchema = z.enum([
  /** The folder is there, and isn't one an earlier try of this start made. */
  "FOLDER_TAKEN",
  /** The branch is there with work on it, or checked out in another folder. */
  "BRANCH_TAKEN",
]);
export type StartInRefusal = Inferred<typeof startInRefusalSchema>;
