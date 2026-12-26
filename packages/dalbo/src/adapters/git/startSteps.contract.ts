import { defaultBranded, type Inferred, type ShownWords } from "dalbo-brands";
import {
  blobSchema,
  branchNameSchema,
  commitSchema,
  filePathSchema,
  planPathSchema,
} from "dalbo-facts";
import { z } from "zod";

/**
 * slice-044: a slice's start as a list of steps, printed for a person or run by dalbo. By cl-albo1, 2026-12-23. In
 * `packages/dalbo/src/adapters/`, beside `ports.ts`: `Code.startSlice`, which every kind of start goes through today,
 * makes the list, and one of the two `DoSteps` below takes it. `dalbo slices` goes through it too, for a branch not made yet,
 * and only ever prints: the one that runs is handed over by `slice start --in`, at its own call, and by nothing else.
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

/** A variable a step's program is given beside the session's own: `CI`, so an install never stops to ask. */
export const stepVariableSchema = defaultBranded(
  "StepVariable",
  z.string().regex(/^[A-Z][A-Z0-9_]*$/u),
).schema();

/** What a step is for. The order here is the order they're done in, both ways. */
export const startStepKindSchema = z.enum([
  "folder",
  "install",
  "write-plan",
  "branch",
  "add-plan",
  "commit-plan",
  /** The folder's mark taken off: from here it's known by its branch. */
  "unmark-folder",
]);
export type StartStepKind = Inferred<typeof startStepKindSchema>;

/** One step. A program is printed as a line, or run in `at` as it is; the plan's file is written by dalbo both ways. */
export const startStepSchema = z.discriminatedUnion("does", [
  z.strictObject({
    does: z.literal("run"),
    kind: startStepKindSchema.exclude(["write-plan"]),
    at: filePathSchema,
    program: stepProgramSchema,
    words: z.array(stepWordSchema),
    given: z.partialRecord(stepVariableSchema, stepWordSchema),
  }),
  /** The plan's text, by its hash: what makes a file there already this start's own. */
  z.strictObject({
    does: z.literal("write"),
    kind: z.literal("write-plan"),
    at: filePathSchema,
    path: planPathSchema,
    blob: blobSchema,
  }),
]);
export type StartStep = Inferred<typeof startStepSchema>;

/** A plan's three steps, there together or not at all. */
const PLANS: ReadonlySet<StartStepKind> = new Set(["write-plan", "add-plan", "commit-plan"]);

/**
 * The steps of one start, each kind once and in order. `branch` is always there; a plan's three together or none, as a
 * purpose subslice has no plan; `folder` only with `--in`, with its mark put on as it's made and taken off last; and an `install` only in a folder that's made.
 */
export const startStepsSchema = z
  .array(startStepSchema)
  .refine(
    (steps) =>
      steps.map(({ kind }) => kind).join(" ") ===
      startStepKindSchema.options
        .filter((each) => steps.some(({ kind }) => kind === each))
        .join(" "),
    "each kind once, in order",
  )
  .refine((steps) => steps.some(({ kind }) => kind === "branch"), "a start makes a branch")
  .refine(
    (steps) => [0, PLANS.size].includes(steps.filter(({ kind }) => PLANS.has(kind)).length),
    "a plan is written, added and committed, or there's none",
  )
  .refine(
    (steps) =>
      !steps.some(({ kind }) => kind === "install") || steps.some(({ kind }) => kind === "folder"),
    "an install is in a folder that's made",
  )
  .refine(
    (steps) =>
      steps.some(({ kind }) => kind === "folder") ===
      steps.some(({ kind }) => kind === "unmark-folder"),
    "a folder that's made is marked, and unmarked at the end",
  );
export type StartSteps = Inferred<typeof startStepsSchema>;

/** What a step's program is given beside the session's own variables. */
export type GivenVariables = Extract<StartStep, { does: "run" }>["given"];

/** What `--in` adds to what `slice start` is asked today. */
export const startInSchema = z.strictObject({
  /** The folder to make, not there yet, or there as an earlier try left it. */
  folder: filePathSchema,
  branch: branchNameSchema,
  onto: commitSchema,
  /** The workspace's install, from its config; null for none, and then it's said. */
  install: z
    .strictObject({
      program: stepProgramSchema,
      words: z.array(stepWordSchema),
      given: z.partialRecord(stepVariableSchema, stepWordSchema),
    })
    .nullable(),
});
export type StartIn = Inferred<typeof startInSchema>;

/** The folder a start by `--in` makes, its mark (git's reason for its lock on it, put on as it's made), and its install. */
export interface StartInto extends Pick<StartIn, "folder" | "install"> {
  readonly mark: ShownWords;
}

export const stepSaidFreeTextSchema = defaultBranded("StepSaidFreeText", z.string()).schema();

/** Where a start stopped: at a step, or at one of its two writes to the store, which come after them all. */
export const startStoppedAtSchema = z.enum([
  ...startStepKindSchema.options,
  "write-start",
  "write-building",
]);

/** What came of a start. */
export const stepsDoneSchema = z.discriminatedUnion("is", [
  /** Handed to a person: today's way, and nothing run. */
  z.strictObject({ is: z.literal("printed") }),
  /** All of it done. `already`: what an earlier try had done; never `install`, as half of one looks the same as a whole. */
  z.strictObject({
    is: z.literal("ran"),
    already: z.array(startStoppedAtSchema.exclude(["install", "write-building"])),
    /** The commit the branch is from: `--onto`'s, or an earlier one on its line that an earlier try started from. */
    from: commitSchema,
  }),
  /** What came after wasn't tried, and what was made stays. Run again as typed, it goes on from here. */
  z.strictObject({
    is: z.literal("stopped"),
    at: startStoppedAtSchema,
    said: stepSaidFreeTextSchema,
  }),
]);
export type StepsDone = Inferred<typeof stepsDoneSchema>;

/**
 * What's there already, as a start finds it. `own` is what an earlier try of this same start left, known with no row:
 * a branch by its name, from a commit on `--onto`'s line, with nothing on it or the one commit adding this plan by its
 * hash; a folder by its being that branch's or, with no branch yet, by this start's mark, at a commit on `--onto`'s line
 * with nothing else changed, and never the main checkout;
 * the plan by its hash. The own folder's commit, or the own branch's, is the start's: `--onto` isn't looked up afresh.
 */
export const foundBeforeSchema = z.enum(["nothing", "own", "another's"]);
export type FoundBefore = Inferred<typeof foundBeforeSchema>;

/** Takes the list. Two of them: one prints it, one runs it, and neither changes a word of it. */
export type DoSteps = (steps: StartSteps) => Promise<StepsDone>;

/**
 * The one refusal `--in` brings: the folder is there and isn't this start's own, or it's gone and git still has it, said
 * with the command that clears it. Every other is today's, by today's code. `BRANCH_EXISTS` gains
 * two: this start's own branch checked out in another folder, which it names, and one that has an earlier version of this plan.
 */
export const startInRefusalSchema = z.enum(["FOLDER_TAKEN"]);
export type StartInRefusal = Inferred<typeof startInRefusalSchema>;
