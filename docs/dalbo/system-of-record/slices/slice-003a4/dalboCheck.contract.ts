import { counted, defaultBranded, type Inferred, nonEmptyFreeText } from "dalbo-brands";
import {
  agentSchema,
  commitSchema,
  durationMsSchema,
  machineNameSchema,
  pidSchema,
  runIdSchema,
  timestampSchema,
  worktreeNameSchema,
} from "dalbo-facts";
import { z } from "zod";

/**
 * slice-003a4: `dalbo check`, over whatever program a repo runs its checks by. By cl-albo1, 2026-12-28, the first version. In
 * `packages/dalbo/src/commands/check/`. The words of `--before` and `--reviewing` are the program's to give, so dalbo has none of them in its code.
 */

/** How the repo's checks are started, the program and its first words. */
export const checksBySchema = z
  .array(defaultBranded("ChecksByWord", z.string().min(1)).schema())
  .min(1);
export type ChecksBy = Inferred<typeof checksBySchema>;
/**
 * The root's `package.json`, in the worktree it's typed in: `"dalbo": { "checksBy": ["node", …] }`, beside the program it names and in the same commit. With none, `dalbo check` is refused,
 * `NO_CHECKS_SET`; with one that isn't as this says, `CHECKS_NOT_STARTED`, saying what's wrong. The rest of the file is its own business.
 */
export const packageChecksSchema = z.object({
  dalbo: z.strictObject({ checksBy: checksBySchema }).optional(),
});

/** A step the code is about to take, as `review`; a thing under review, as `source-code`; a check; a stage. Each the program's own word. */
const WORD = /^[a-z]+(?:-[a-z]+)*$/u;
export const beforeSchema = defaultBranded("CheckedBefore", z.string().regex(WORD)).schema();
export const reviewingSchema = defaultBranded("CheckedReviewing", z.string().regex(WORD)).schema();
export const checkNamedSchema = defaultBranded("CheckNamed", z.string().regex(WORD)).schema();
/** An area or a package, by the program's own word; a folder is never listed. */
export const placeNamedSchema = defaultBranded("PlaceNamed", z.string().regex(WORD)).schema();
export const stageNamedSchema = defaultBranded("CheckStageNamed", z.string().regex(WORD)).schema();

/** What the program can be asked for: its answer to `--offers`, one JSON object. A word typed that isn't in it is refused, with those that are. */
export const checksOfferedSchema = z.strictObject({
  before: z.array(beforeSchema).min(1),
  /** The one taken where none is typed. */
  unlessTyped: beforeSchema,
  reviewing: z.array(reviewingSchema),
  /** Every check it has, and each place it can be narrowed to, for slice-047e: none where it can't be. */
  checks: z.array(checkNamedSchema).min(1),
  places: z.array(placeNamedSchema),
});
export type ChecksOffered = Inferred<typeof checksOfferedSchema>;

/**
 * Whether it may take what has passed before from the cache, by the program's word, so dalbo knows no step by name. `not-for-this-step`: the step asks
 * for a fresh run and this isn't one, so it's no commit's pass.
 */
export const cacheUsedSchema = defaultBranded(
  "CacheUsed",
  z.enum(["none", "allowed", "not-for-this-step"]),
).schema();

/**
 * What a check is said to read, as one mark: the same mark is the same check over the same files. The program's own, as moon's hash of a task, and dalbo never works one out. It's as good as the program's
 * list of what each check reads.
 */
export const filesReadMarkSchema = defaultBranded(
  "FilesReadMark",
  z.string().regex(/^[0-9a-f]{16,128}$/u),
).schema();

/**
 * How one check ended in one package, or in the root (devalbo, 2026-12-28, of a landing as "a series of check assertions that needs to be tracked"). `not-known`: it had begun, and the run was
 * stopped. One that isn't told hadn't ended, as far as is known. `failed` in a run that was stopped is one that ended by itself before the stop.
 */
export const checkResultSchema = z.strictObject({
  check: checkNamedSchema,
  place: placeNamedSchema,
  how: z.enum(["passed", "failed", "not-known"]),
  /** True where it wasn't run: it had passed before, over the same files. */
  fromCache: z.boolean(),
  /** From its start to its end, its wait for workers in it. */
  tookMs: durationMsSchema,
  /** How much of that was waiting for workers; null for a check that asks for none, or where it isn't known. */
  waitedMs: durationMsSchema.nullable(),
  /** Null where the program has none. */
  filesRead: filesReadMarkSchema.nullable(),
});
export type CheckResult = Inferred<typeof checkResultSchema>;

const unchangedSchema = z.strictObject({ is: z.literal("nothing-changed"), sameAs: commitSchema });
type NothingChanged = Inferred<typeof unchangedSchema>;
/** One line of the file the program writes, at the path it's given by `--told-in`. In order: one `begins`, then stages, each with its checks' results before its end, then one `ended`. */
export const checkToldSchema = z.discriminatedUnion("is", [
  z.strictObject({
    is: z.literal("begins"),
    /** Each is in one stage that begins. */
    runs: z.array(checkNamedSchema).min(1),
    /** Any at all, and the run is partial: never shown as the step's pass. */
    leavesOut: z.array(checkNamedSchema),
    cache: cacheUsedSchema,
  }),
  z.strictObject({
    is: z.literal("stage-began"),
    stage: stageNamedSchema,
    runs: z.array(checkNamedSchema).min(1),
  }),
  /** Told as the stage ends, stopped or not. */
  z.strictObject({ is: z.literal("check-ended"), result: checkResultSchema }),
  z.strictObject({
    is: z.literal("stage-ended"),
    stage: stageNamedSchema,
    passed: z.boolean(),
    failed: z.array(checkNamedSchema),
  }),
  z.strictObject({ is: z.literal("ended"), passed: z.boolean() }),
  /** Alone in the file: every file of the worktree, those not committed among them, is as it is in `sameAs`, so there was nothing to run. */
  unchangedSchema,
]);
export type CheckTold = Inferred<typeof checkToldSchema>;

/**
 * How a run is shown. **Passed takes it all:** the program's exit 0; one `begins`, first; every check it named in a stage that began; every stage
 * that began ended, and passed; one result at least told for each check it named, and every one of them `passed`; and one `ended`, last, that says it passed. Exit 0 with anything less is `disagrees`, and so is a stage that
 * passed with a check in `failed`. `nothing-changed` is told alone and with exit 0, or it `disagrees`.
 */
export const runShownSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("passed"), partial: z.boolean() }),
  z.strictObject({
    is: z.literal("failed"),
    stage: stageNamedSchema.nullable(),
    failed: z.array(checkNamedSchema),
  }),
  /** It exits 0 and what was told is less than a pass, or it said it passed and exits otherwise: a failure, said as this. No word and an exit but 0 is `failed`. */
  z.strictObject({ is: z.literal("disagrees"), why: nonEmptyFreeText("how the two differ") }),
  /** No failure, and no pass of its own. `standsOn`: the newest run that's that commit's pass, by `IsCommitsPass` for the step it was before; null where the log has none. */
  unchangedSchema.extend({ standsOn: runIdSchema.nullable() }),
  z.strictObject({ is: z.literal("running") }),
  z.strictObject({ is: z.literal("never-ended") }),
  /** Run on another computer, whose processes can't be seen from here. */
  z.strictObject({ is: z.literal("no-end-recorded") }),
]);
export type RunShown = Inferred<typeof runShownSchema>;

/** The program's exit code; null where a signal ended it. */
export const exitedSchema = counted("an exit code", z.number().int().min(0).max(255)).nullable();
/** How it ended by what was told alone: which run a `nothing-changed` stands on is put in by whoever has the log. */
export type HowTold = Exclude<RunShown, NothingChanged> | NothingChanged;
export type HowItEnded = (
  exited: Inferred<typeof exitedSchema>,
  told: readonly CheckTold[],
) => HowTold;

/**
 * What it was run on: `as-committed`, every file of the worktree committed as it began, and neither the commit nor a file moved by its end. A file
 * git doesn't know, and doesn't ignore, isn't committed. `not-known`: nobody looked at its end, as it's running or never ended.
 */
export const runTreeSchema = defaultBranded(
  "RunTree",
  z.enum(["as-committed", "not-committed", "moved", "not-known"]),
).schema();

/**
 * What dalbo started, each word as it was given: the program, `checksBy`'s words and what was asked for. A path under the worktree is from its root, and where the
 * program was to write is left out, so the same run in two worktrees has the same words.
 */
export const startedCommandSchema = z
  .array(defaultBranded("StartedWord", z.string().min(1)).schema())
  .min(1);

/** The folder it was typed in, from its worktree's root: `.` for the root. The program itself is always started at the root. */
export const typedInFolderSchema = defaultBranded(
  "TypedInFolder",
  z.string().regex(/^(?:\.|(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$)).+)$/u),
).schema();

/** Where it was on this computer, whole, in the run's report alone: a row goes into git, and a person's own folders don't. */
export const reportStartSchema = z.strictObject({
  worktreeAt: defaultBranded("WorktreeAt", z.string().min(1)).schema(),
  startedCommand: startedCommandSchema,
  /** The dalbo that follows it: gone with no end written, the run is `never-ended`, as is one that began before this computer was last started, whatever has its number now. */
  process: pidSchema,
});

/** The end, in the run's report, written before the row is: all that `runs` needs where the row couldn't be. */
export const reportEndSchema = z.strictObject({ exited: exitedSchema, treeMoved: z.boolean() });

/**
 * One line of the log of checks' results, `check-results.log.jsonl`, beside the log of runs and kept as it is: a check in a package a line, added as its stage ends. **Never cut,** and each has what its row
 * will have (devalbo, 2026-12-28: "they should be recorded in some type of store", "for historical analysis"). Who ran it, the commit and the load are its run's, by `run`.
 */
export const checkLoggedSchema = z.strictObject({
  run: runIdSchema,
  /** When it was told, as its stage ended. */
  at: timestampSchema,
  stage: stageNamedSchema,
  result: checkResultSchema,
});
export type CheckLogged = Inferred<typeof checkLoggedSchema>;

/** How busy the computer was, over the last minute: the processes that wanted a core. It means nothing without the cores. */
export const loadSchema = counted("processes that wanted a core", z.number().nonnegative());
const coreCountSchema = counted("a computer's cores", z.int().positive());

/**
 * One line of the log of runs, `check-runs.log.jsonl`, in the store's folder and no store of dalbo's: outside git, on this computer. Lines are only ever added, each in
 * one write. **Three kinds, and each has what its row will have once there are rows,** so they can be read into the store then as they are. A line that can't be read is
 * passed over, and counted; it never stops a check or a look.
 */
export const runLoggedSchema = z.discriminatedUnion("is", [
  z.strictObject({
    is: z.literal("began"),
    run: runIdSchema,
    who: agentSchema,
    at: timestampSchema,
    commit: commitSchema,
    machineName: machineNameSchema,
    worktreeName: worktreeNameSchema,
    before: beforeSchema.nullable(),
    /** Null where the program ended without a word, or had nothing to run. */
    leftOut: z.array(checkNamedSchema).nullable(),
    cache: cacheUsedSchema.nullable(),
    filesUncommitted: z.boolean(),
    runFor: nonEmptyFreeText("what a run of checks was for").nullable(),
    startedCommand: startedCommandSchema,
    typedInFolder: typedInFolderSchema,
    /** As it began, so a slow run can be told from a busy computer (devalbo, 2026-12-28). Both null where the computer doesn't say. */
    loadAtStart: loadSchema.nullable(),
    coreCount: coreCountSchema.nullable(),
  }),
  z.strictObject({
    is: z.literal("stage"),
    run: runIdSchema,
    at: timestampSchema,
    stage: stageNamedSchema,
    how: z.enum(["began", "passed", "failed"]),
  }),
  z.strictObject({
    is: z.literal("ended"),
    run: runIdSchema,
    at: timestampSchema,
    how: runShownSchema,
    exited: exitedSchema,
    treeMoved: z.boolean(),
  }),
]);
export type RunLogged = Inferred<typeof runLoggedSchema>;

const unreadableCountSchema = counted("lines that can't be read", z.number().int().min(0));

/** Every run a log has, newest first, and how many of its lines couldn't be read. An `ended` or a `stage` of a run that never began is one of those. */
export type RunsIn = (lines: readonly RunLogged[]) => readonly RunListed[];
export interface LogRead {
  readonly lines: readonly RunLogged[];
  readonly unreadable: Inferred<typeof unreadableCountSchema>;
}

/** A run as `dalbo runs` has it. */
export const runListedSchema = z.strictObject({
  run: runIdSchema,
  who: agentSchema,
  how: runShownSchema,
  commit: commitSchema,
  began: timestampSchema,
  /** Null while it runs, and where its end isn't known. */
  endedAt: timestampSchema.nullable(),
  /** Null for checks named one by one. */
  before: beforeSchema.nullable(),
  tree: runTreeSchema,
  /** Null where the program ended without a word, or had nothing to run. */
  cache: cacheUsedSchema.nullable(),
  /** False where its end couldn't be added to the log: how it ended is from its report. */
  endRecorded: z.boolean(),
  runFor: nonEmptyFreeText("what a run of checks was for").nullable(),
  startedCommand: startedCommandSchema,
  typedInFolder: typedInFolderSchema,
});
export type RunListed = Inferred<typeof runListedSchema>;
/**
 * Whether it's its commit's pass of `step`, as a hand-off asks for `review`'s: passed, whole, `before` that step and no other, `as-committed`, and its `cache`
 * `none` or `allowed`.
 */
export type IsCommitsPass = (run: RunListed, step: Inferred<typeof beforeSchema>) => boolean;

/** What `dalbo runs` asks for. */
export const runsAskedSchema = z.strictObject({
  run: runIdSchema.nullable(),
  commit: commitSchema.nullable(),
  agent: agentSchema.nullable(),
});
export type RunsAsked = Inferred<typeof runsAskedSchema>;

/** `dalbo check`'s own refusals, before anything is started, each naming `pnpm check:direct`. Once it has, the exit is the program's. */
export const checkRefusalSchema = z.enum(["NO_CHECKS_SET", "CHECKS_NOT_STARTED", "NOT_OFFERED"]);
export type CheckRefusal = Inferred<typeof checkRefusalSchema>;

/** `dalbo runs`' own, each exit 2: an id the log hasn't; and a log that's there and can't be read, so it's never taken for "no runs". */
export const runsRefusalSchema = z.enum(["RUN_NOT_FOUND", "RUNS_UNREADABLE"]);
export type RunsRefusal = Inferred<typeof runsRefusalSchema>;
