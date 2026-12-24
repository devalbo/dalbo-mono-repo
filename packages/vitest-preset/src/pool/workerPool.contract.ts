import { counted, defaultBranded, type Inferred, type ShownWords } from "dalbo-brands";
import { z } from "zod";

/**
 * slice-031h: every check on this machine draws its Vitest workers from one pool. By cl-albo1, 2026-12-24, from
 * bfg-mono-repo's worker pool at 7ce6e0de0. In `packages/vitest-preset/src/pool/`. What's here is what's ours or what
 * another repo's checks would have to agree with; the rest is bfg's four files, as they are.
 */

/**
 * Under the person's home: what every project on this machine shares, whichever dalbo each has (devalbo, 2026-12-24: "across multiple
 * projects, we might need a shared .dalbo folder"). All that's in it is short-lived, so it can be deleted at any time.
 */
export const MACHINE_FOLDER = ".dalbo/machine";
/** In it, the pool. The number goes up when a claim's shape changes, so an older project's checks and a newer one's never misread each other. */
export const POOL_FOLDER = "workers-1";
/** Under the home too, and never in the folder above: what the machine's owner sets by hand. */
export const MACHINE_SETTINGS_FILE = ".dalbo/settings.json";

/** A project, all its worktrees together: written in its own file, so the pool asks git nothing. */
export const poolWorkspaceSchema = defaultBranded(
  "PoolWorkspace",
  z.string().regex(/^[a-z0-9][a-z0-9._-]*$/u),
).schema();

/**
 * The machine's: how big the pool is, from the cores the machine says it has. Never a repo's: two projects with two sizes would each
 * think the pool another size. With no file, 95. A file that's wrong fails the run, naming its whole path, as nobody in another
 * project will know of it.
 */
export const machineSettingsSchema = z.strictObject({
  pool: z.strictObject({
    /** The pool's size, of the machine's cores, rounded down, and never under 1. */
    coresPercent: counted("a share of the cores", z.number().int().min(10).max(100)),
    /**
     * The most workers the pool ever holds, whatever the share comes to: the smaller of the two is its size. Left out, there's no
     * such limit (devalbo, 2026-12-24: "even if i have 14 cores, i can give dalbo an upper limit anyway").
     */
    maxCoresAllowed: counted("cores, one or more", z.number().int().positive()).optional(),
  }),
});
export type MachineSettings = Inferred<typeof machineSettingsSchema>;

/** At the repo's root, on its own branch with the code, since the tests read it with no dalbo and no `records` there. */
export const CHECK_WORKERS_FILE = "check-workers.json";

/**
 * The workspace's: how its own suites use the pool (devalbo, 2026-12-24: "31h should be related to machine configuration and have a
 * workspace config for worker count thresholds"). Always there, each setting in it. One that's wrong, or gone, fails the run.
 */
export const checkWorkersSchema = z.strictObject({
  workspace: poolWorkspaceSchema,
  /**
   * The most of the pool this workspace holds at once, all its worktrees and suites together, so another project's checks have room
   * (devalbo, 2026-12-24: "maybe workspaces can have upper bounds, too, in case there are multiple dalbos going"). Never passed, even
   * by two suites that start together, but for a short suite's one worker, which it has whatever is free (cl-rp1/530). Left out,
   * there's no such limit but the pool's own.
   */
  maxWorkersAllowed: counted("workers, one or more", z.number().int().positive()).optional(),
  /** A suite is long from this much of tests, its files' times summed. One with no report yet counts as long. */
  longFromSeconds: counted("seconds of tests, summed", z.number().int().positive()),
  /**
   * The fewest workers a long suite starts with, or all of the pool or of `maxWorkersAllowed` where either is smaller: it waits for them, however long, and a
   * suite keeps what it starts with.
   */
  leastForLong: counted("workers, one or more", z.number().int().positive()),
});
export type CheckWorkers = Inferred<typeof checkWorkersSchema>;

/**
 * What a process that loads a Vitest config is about to do. Only `tests` claims, and once a process. `listing` runs none, as
 * `pnpm tests:list` and knip do; `inside` was started by a test, whose own run has its workers already;
 * `watching` stays open till a person closes it. None of the three claims or waits.
 */
export const configLoadedForSchema = z.enum(["tests", "listing", "inside", "watching"]);
export type ConfigLoadedFor = Inferred<typeof configLoadedForSchema>;

/** A task, as a claim names it: its repo's folder, its package, and its kind of test. */
export const poolTaskSchema = defaultBranded(
  "PoolTask",
  z.string().regex(/^[^/\n]+ [^/\s]+:[a-z][a-z-]*$/u),
).schema();

/** A slot's file, `slot-<n>.claim`, one worker each: bfg's own shape, and the workspace. Its process gone, the slot is free. */
export const poolClaimSchema = z.strictObject({
  pid: counted("the process holding a slot", z.number().int().positive()),
  workspace: poolWorkspaceSchema,
  task: poolTaskSchema,
  since: counted("a moment, in milliseconds since the epoch", z.number().nonnegative()),
});
export type PoolClaim = Inferred<typeof poolClaimSchema>;

/** How many workers a suite has. */
export const workersSchema = counted("workers, one or more", z.number().int().positive());

/**
 * What a suite got. `no-pool` is the pool's own fault, as a home that can't be written: the suite runs with Vitest's own number of
 * workers, and says why. The pool never fails a suite; only its owner's settings, being wrong, do.
 */
export type Got =
  | {
      readonly is: "workers";
      readonly workers: Inferred<typeof workersSchema>;
      readonly poolSize: Inferred<typeof workersSchema>;
      readonly claim: PoolClaim;
    }
  | { readonly is: "no-pool"; readonly why: ShownWords };

/** What a suite says after a minute's wait, and each minute after: how many it waits for, and who holds the slots. */
export type WaitingLine = (
  waitsFor: Inferred<typeof workersSchema>,
  heldBy: readonly PoolClaim[],
) => ShownWords;

/** What a suite says on stderr as it starts: "4 of 13 workers", and for what; or that there's no pool, and why. */
export type GotLine = (got: Got) => ShownWords;

/** Whether a claim still holds its slot: not where its process is gone, nor where it was made before the machine last started. */
export type StillHeld = (
  claim: PoolClaim,
  machineStarted: PoolClaim["since"],
  alive: (pid: PoolClaim["pid"]) => boolean,
) => boolean;
