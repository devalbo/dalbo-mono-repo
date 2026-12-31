import { defaultBranded, type Inferred, nonEmptyFreeText, type ShownWords } from "dalbo-brands";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { z } from "zod";

/**
 * slice-023f: what one repo says of itself, so `config-by-convention` judges any repo and has nothing of dalbo's in it (devalbo,
 * 2026-12-24: "23f also needs to work for projects/non-dalbo repos, not just this one"). By cl-albo1, 2026-12-24. In
 * `packages/lint/src/convention/`. A finding and the approved list's row are bfg-mono-repo's shapes, copied.
 */

/** The repo's own file, at its root. With none, `CONVENTIONS_UNSET` is what's judged. */
export const CONVENTIONS_FILE = "config-conventions.json";

/** What a package's `extends` names: a file from the repo's root, or a package's, as `@brute-force-games/typescript-config/tsconfig.base.json`. */
export const sharedTsconfigSchema = defaultBranded(
  "SharedTsconfig",
  z.string().regex(/\.json$/u),
).schema();

/** A task by its name, as its runner has it: `typecheck`, `check:all`. Every runner has names of its own, so only a space is refused. */
export const conventionTaskSchema = defaultBranded(
  "ConventionTask",
  z.string().regex(/^\S+$/u),
).schema();

/**
 * What a task runs, in one line, as its runner settles it: `oxlint --type-aware .`. Compared as text. Whatever changes whether a failure
 * counts is in it, in words, where the runner has such a thing: `tsc --noEmit -p . (its failure is let by)`.
 */
export const taskRunsSchema = defaultBranded("TaskRuns", z.string().min(1)).schema();
export type TaskRuns = Inferred<typeof taskRunsSchema>;

/** A task every package that has it runs alike. `every`: and every package has it; `some`: only those that need it. */
export const sharedTaskSchema = z.strictObject({
  task: conventionTaskSchema,
  in: z.enum(["every", "some"]),
});
export type SharedTask = Inferred<typeof sharedTaskSchema>;

/** A folder of tests, and the task that runs it. */
export const testsRunBySchema = z.strictObject({
  folder: filePathSchema,
  by: conventionTaskSchema,
});

export const testFilesEndSchema = defaultBranded(
  "TestFilesEnd",
  z.string().regex(/^\.[a-z]+\.[a-z]+$/u),
).schema();

/**
 * A package kept as it is, as an archive. **Nothing is judged in it, so it takes the words of whoever approved that,** as a row of the approved
 * list does: without them, leaving a package out would be the way round the list (cl-vk7/528#1).
 */
export const notJudgedSchema = z.strictObject({
  folder: filePathSchema,
  why: nonEmptyFreeText("why a workspace package isn't held to the conventions"),
  approvedBy: nonEmptyFreeText("the words approving it, whose and when"),
});
export type NotJudged = Inferred<typeof notJudgedSchema>;

export const conventionsSchema = z.strictObject({
  /** What a package may extend. Each is held to the options of the one it extends. */
  tsconfigs: z.array(sharedTsconfigSchema).min(1),
  /** The list every package's `include` is, or null where they may differ. */
  include: z.array(filePathSchema).min(1).nullable(),
  /** Each folder a package names in its `package.json`'s `imports`, `"#src/*.ts": "./src/*.ts"`, where it has it, and no other. None: not judged (slice-051). */
  namedFolders: z.array(filePathSchema).default([]),
  /** None where the repo's runner isn't one we read. A task two packages have that's in neither list is named, as not judged. */
  sharedTasks: z.array(sharedTaskSchema),
  tests: z.array(testsRunBySchema),
  /** Workspace packages that aren't judged, by a folder or one they're under: every run says so. One that's none is refused. */
  notJudged: z.array(notJudgedSchema).default([]),
  /** What a test file's name ends in, `.test.ts`: one under a package's tests named as a test by another ending is refused. Null: not judged. */
  testFilesEnd: testFilesEndSchema.nullable(),
});
export type Conventions = Inferred<typeof conventionsSchema>;

/** A repo that has said nothing: one shared file, and nothing of its tasks. */
export const CONVENTIONS_UNSET = {
  tsconfigs: ["tsconfig.base.json"],
  include: null,
  namedFolders: [],
  sharedTasks: [],
  tests: [],
  testFilesEnd: null,
  notJudged: [],
};

/** What the run judged, said whether or not anything was found: a part that wasn't is named, and never read as passed. */
export const conventionPartSchema = z.enum(["tsconfigs", "names", "tasks", "tests"]);
export type ConventionPart = Inferred<typeof conventionPartSchema>;

/** One task in one package, as it would be run: the runner's defaults, and what the package changes, already put together. */
export const packageTaskSchema = z.strictObject({
  /** From the repo's root; `.` is the root itself. */
  folder: filePathSchema,
  task: conventionTaskSchema,
  runs: taskRunsSchema,
});
export type PackageTask = Inferred<typeof packageTaskSchema>;

/** What a runner says when it's asked: each package's tasks, or why it couldn't say, in words to print. */
export type TasksAnswer =
  | { readonly kind: "answered"; readonly tasks: readonly PackageTask[] }
  | { readonly kind: "unanswered"; readonly why: ShownWords };

/**
 * What starts a repo's checks (devalbo, 2026-12-24: "this is what interfaces are for"; "make sure interface doesn't overfit to moon or
 * turbo or other stuff"). **It gives facts and judges nothing:** which package runs what. Whether two packages differ is worked out
 * from those, the same for every runner, since only some of them have the idea of a task that's shared. moon's is the one shipped.
 */
export interface TaskRunner {
  /** Whether this repo has it, by its files. */
  readonly isIn: (root: FilePath) => boolean;
  /**
   * Every task each package runs, and the root's. One that only waits for others isn't in it, and nor is one a package hasn't, or leaves
   * out: the two look alike in most runners. It runs none of them. One that can't be asked, or whose answer can't be
   * read, says why, and never gives an empty list (slice-057o; devalbo, 2026-12-31T03:26:17.503Z: "yes").
   */
  readonly tasksIn: (root: FilePath) => TasksAnswer;
}

/**
 * Where a package differs: it hasn't a task that's `every`'s, or runs a shared one otherwise than most that have it do. Where no way is
 * most packages', each is named.
 */
export const taskDifferenceSchema = z.discriminatedUnion("is", [
  z.strictObject({
    is: z.literal("not-there"),
    folder: filePathSchema,
    task: conventionTaskSchema,
  }),
  z.strictObject({
    is: z.literal("runs-otherwise"),
    folder: filePathSchema,
    task: conventionTaskSchema,
    runs: taskRunsSchema,
    most: taskRunsSchema.nullable(),
  }),
]);
export type TaskDifference = Inferred<typeof taskDifferenceSchema>;
export type TaskDifferences = (
  folders: readonly FilePath[],
  shared: readonly SharedTask[],
  tasks: readonly PackageTask[],
) => readonly TaskDifference[];

/** Which parts there was anything said for. Shared tasks listed where no runner we read is in the repo is a stop, before this. */
export type PartsJudged = (conventions: Conventions) => readonly ConventionPart[];
