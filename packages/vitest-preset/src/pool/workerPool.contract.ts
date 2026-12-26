import { counted, type Inferred } from "dalbo-brands";
import { poolWorkspaceSchema } from "dalbo-shared-dalbo-folder";
import { z } from "zod";

/**
 * How this repo's own suites use the computer's workers (slice-031h, by cl-albo1, 2026-12-24). Who has which is
 * `dalbo-shared-dalbo-folder`'s (slice-031h2): what's here is this repo's own file, and what a run is about to do.
 */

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
   * by two suites that start together. Left out,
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
 * What a process that loads a Vitest config is about to do. `tests` asks for workers, once a process; so does `watching`, which stays
 * open till a person closes it, to watch files or to step through a test: it has one. `listing` runs none, as `pnpm tests:list` and
 * knip do, and asks for none; `inside` was started by a test, whose worker is waiting for it, and has that one.
 */
export const configLoadedForSchema = z.enum(["tests", "listing", "inside", "watching"]);
export type ConfigLoadedFor = Inferred<typeof configLoadedForSchema>;
