import { defaultBranded, type Inferred, type ShownWords, type CheckExit } from "dalbo-brands";
import { z } from "zod";
import { kindWithFolderSchema } from "#src/tags/kinds.contract.ts";
import type { TAG_GROUPS, TaggedInFile, Tagged, TestFile } from "../tags/tags.contract.ts";

/**
 * slice-031g's contract, as code: what `pnpm quick` is given, what it works out from that, and what it says. Pure, but for
 * `QuickPorts`. Its meanings are in 031g-quick.contract.md. First what QUICK-01c and QUICK-06 are written to (cl-rv1/392).
 */

/** Where a value is in what an entry exports, as `DALBO_SQLITE.facts`. */
export const exportPathSchema = defaultBranded("ExportPath", z.string().min(1)).schema();
export type ExportPath = Inferred<typeof exportPathSchema>;
export const valuesTextSchema = defaultBranded("ValuesText", z.string()).schema();
/**
 * What an entry exports by value, written out whole: the same for the same values, other for any other. `left`: those
 * that can't be written and are named; `refused`, any other that can't be.
 */
export type ValuesWritten = (
  entry: object,
  left: ReadonlySet<ExportPath>,
) => { readonly text: Inferred<typeof valuesTextSchema>; readonly refused: readonly ExportPath[] };

/**
 * What a package promises, as text to be hashed. **It doesn't fail where it can't tell:** its types can't be written out, an export can't,
 * or its entry throws as it loads. `cannot-tell` then hashes the package's source and the `contract.sum` of each package it uses, since
 * what it promises can change through one of those with its own source the same (cl-vk7/564#1, cl-rp1/640#2). `why` is written to
 * `.check/contract.why`, empty where it could tell, an output of the task as the sum is, so `quick` can say it from the cache too.
 */
export type ContractText =
  | { readonly is: "written"; readonly text: ShownWords }
  | {
      readonly is: "cannot-tell";
      readonly source: ShownWords;
      readonly usedSums: readonly ShownWords[];
      readonly why: ShownWords;
    };

type Command = Inferred<(typeof TAG_GROUPS)["command"]>;
/** Each command that hasn't one `quick+` scenario that runs, with those it has: none, or two and more. */
export type NotOnceQuick = (
  files: ReadonlyMap<TestFile, TaggedInFile>,
  commands: ReadonlySet<Command>,
) => readonly {
  readonly command: Command;
  readonly at: readonly Pick<Tagged, "file" | "line">[];
}[];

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
/** A package's folder in `packages/`, as moon names it: `facts`. */
export const folderSchema = defaultBranded("QuickPackageFolder", z.string().min(1)).schema();
export type PackageFolder = Inferred<typeof folderSchema>;
/** A file's text, or what a program wrote. */
export const fileTextSchema = defaultBranded("QuickFileText", z.string()).schema();
export type FileText = Inferred<typeof fileTextSchema>;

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
    kind: kindWithFolderSchema.exclude(["unit"]),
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
  /** The line it's run by: its own, `Scenario:`'s. Vitest finds none by its tags' line or a step's (tried, 2026-12-24). */
  at: lineSchema,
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

/** Why a package's contract couldn't be told, in a line. */
export const whyNotToldSchema = defaultBranded("WhyNotTold", z.string().min(1)).schema();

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
  /** The packages whose contract couldn't be told, and why, by `contract.why` (slice-047g). */
  notTold: z.array(z.strictObject({ package: folderSchema, why: whyNotToldSchema })).default([]),
});
export type QuickRun = Inferred<typeof quickRunSchema>;

/** What's printed, and the exit: 1 for a test or a check that failed, 2 for one that couldn't be run. */
export type QuickSaid = (
  run: QuickRun,
  before: readonly Inferred<typeof secondsSchema>[],
) => {
  readonly lines: readonly ShownWords[];
  readonly exit: CheckExit;
};

/** The two things it reaches: git, read alone, and moon. */
export interface QuickPorts {
  readonly changedSince: (base: Inferred<typeof branchSchema>) => Promise<readonly ChangedFile[]>;
  readonly runTasks: (tasks: readonly Inferred<typeof taskSchema>[]) => Promise<readonly TaskRan[]>;
}
