import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * slice-031g's contract, as code: what `pnpm quick` is given, what it works out from that, and what it says. Pure, but
 * for `QuickPorts`. Goes in `packages/vitest-preset/src/quick/`. Its meanings are in 031g-quick.contract.md. `TestTag`, `TestFile` and `LineNumber` are slice-031f's.
 */

export const packageNameSchema = defaultBranded("QuickPackage", z.string().min(1)).schema();
export type PackageName = Inferred<typeof packageNameSchema>;
export const changedPathSchema = defaultBranded("ChangedPath", z.string().min(1)).schema();
export type ChangedPath = Inferred<typeof changedPathSchema>;
export const lineSchema = defaultBranded("QuickLine", z.int().positive()).schema();
export const branchSchema = defaultBranded("BaseBranch", z.string().min(1)).schema();
export const secondsSchema = defaultBranded("Seconds", z.number().nonnegative()).schema();
export const percentSchema = defaultBranded("Percent", z.number().min(0).max(100)).schema();
export const testsSchema = defaultBranded("TestsRun", z.int().nonnegative()).schema();
export const taskSchema = defaultBranded("MoonTask", z.string().regex(/^[\w-]+:[\w-]+$/u)).schema();
export const shownSchema = defaultBranded("ShownLine", z.string()).schema();

/** A file changed since the parent branch, uncommitted and new ones too, and which of its lines. */
export const changedFileSchema = z.strictObject({
  path: changedPathSchema,
  lines: z.union([z.enum(["all", "deleted"]), z.array(lineSchema)]),
});
export type ChangedFile = Inferred<typeof changedFileSchema>;

/** An edited test to run by itself, unit tests apart, which their package's run has. */
export const editedTestSchema = z.discriminatedUnion("is", [
  z.strictObject({
    is: z.literal("file"),
    kind: z.enum(["property", "seams", "integration"]),
    path: changedPathSchema,
  }),
  z.strictObject({ is: z.literal("feature"), path: changedPathSchema }),
  z.strictObject({ is: z.literal("scenarios"), path: changedPathSchema, at: z.array(lineSchema) }),
]);
export type EditedTest = Inferred<typeof editedTestSchema>;

/**
 * A scenario's lines, its tags' first to its last step's or row's; `background` where it's the feature's or a Rule's.
 * `runs` is false where it, or what it's under, is `blocked-by` or `by-hand`: a line would run it all the same.
 */
export const scenarioSpanSchema = z.strictObject({
  is: z.enum(["scenario", "background", "tags"]),
  from: lineSchema,
  to: lineSchema,
  runs: z.boolean(),
});
export type SpansOf = (path: ChangedPath) => readonly Inferred<typeof scenarioSpanSchema>[];
export type EditedTests = (
  changed: readonly ChangedFile[],
  spansOf: SpansOf,
) => readonly EditedTest[];

/** What a changed file is to the quick run. */
export const reachSchema = z.enum(["package", "test", "document", "not-looked-at"]);
export type ReachOf = (path: ChangedPath) => Inferred<typeof reachSchema>;

/** A task as moon's report has it. */
export const taskRanSchema = z.strictObject({
  task: taskSchema,
  how: z.enum(["passed", "failed", "cached", "skipped", "not-started"]),
  took: secondsSchema,
});
export type TaskRan = Inferred<typeof taskRanSchema>;

export const packageChangeSchema = z.strictObject({
  package: packageNameSchema,
  what: z.enum(["contract", "internals-only"]),
  usedBy: z.array(packageNameSchema),
});
/** By each package's `contract.sum`, now and at the last quick run whose tasks passed; none before counts as contract. */
export type PackageChange = Inferred<typeof packageChangeSchema>;

export const quickRunSchema = z.strictObject({
  changes: z.array(packageChangeSchema),
  tasks: z.array(taskRanSchema),
  unitTests: testsSchema,
  scenarios: testsSchema,
  edited: z.array(editedTestSchema),
  notLookedAt: z.array(changedPathSchema),
  noTestFor: z.array(changedPathSchema),
  coverage: z
    .strictObject({ percent: percentSchema, shortIn: z.array(changedPathSchema) })
    .nullable(),
  notRun: z.array(z.strictObject({ task: taskSchema, tests: testsSchema.nullable() })),
  took: secondsSchema,
});
export type QuickRun = Inferred<typeof quickRunSchema>;

/** What's printed, and the exit: 1 for a test or a check that failed, 2 for one that couldn't be run. */
export type QuickSaid = (
  run: QuickRun,
  before: readonly Inferred<typeof secondsSchema>[],
) => {
  readonly lines: readonly Inferred<typeof shownSchema>[];
  readonly exit: 0 | 1 | 2;
};

/** The two things it reaches: git, read alone, and moon. */
export interface QuickPorts {
  readonly changedSince: (base: Inferred<typeof branchSchema>) => Promise<readonly ChangedFile[]>;
  readonly runTasks: (tasks: readonly Inferred<typeof taskSchema>[]) => Promise<readonly TaskRan[]>;
}
