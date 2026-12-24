import type { join } from "node:path";
import { counted, defaultBranded, nonEmptyFreeText } from "@brute-force-games/brands";
import type { Inferred } from "@brute-force-games/brands";
import { z } from "zod";
import type { Keeper } from "./keeper.ts";
import { wantOf } from "./usualTime.ts";
import type { Usual } from "./usualTime.ts";

/**
 * A check's Vitest workers, claimed from one pool as each task starts and given back as it ends
 * (roadmap slice-282, over slice-256b's lane shares and lent pool; the user, 2026-12-02: "i feel
 * like quick checks should each claim on start and release on finish, then reclaim for next, so
 * if stuff gets locked, it at least gets released and blocks"). merge:check names the pool: one
 * folder every check in the repo draws from, the full check and each `--quick`, sized at
 * tooling/loadlock.json's `pool.coresPercent` of the machine's cores. Each worker is a slot file,
 * made only where none is, so two tasks starting together never claim the same one, and naming the
 * task holding it (`package#script`) so a hung suite is named by what it is. A task wants a share
 * of the pool by its usual time (usualTime.ts; slice-256d); a long suite whose share isn't free
 * waits for it, a tenth of its usual time at most, then takes what's free; a short one never waits.
 * A task keeps what it claimed until it ends, then gives its slots back. A slot whose task died is
 * free again.
 */

/** The pool's folder, and how many workers it holds. */
const POOL_VARIABLE = "BFG_VITEST_POOL";
const POOL_SIZE_VARIABLE = "BFG_VITEST_POOL_SIZE";

const sizeSchema = z.preprocess(
  Number,
  counted("the workers a pool holds", z.number().int().positive()),
);

/** The pool: its folder, and how many workers it holds. */
const poolSchema = z.object({
  folder: nonEmptyFreeText("a worker pool's folder"),
  size: sizeSchema,
});
type Pool = Inferred<typeof poolSchema>;

/** The pool `environment` names; none outside a check. */
type PoolIn = { readonly kind: "none" } | { readonly kind: "pool"; readonly pool: Pool };

/** The pool `environment` names. */
const poolIn = (environment: NodeJS.ProcessEnv): PoolIn =>
  environment[POOL_VARIABLE] === undefined
    ? { kind: "none" }
    : {
        kind: "pool",
        pool: poolSchema.parse({
          folder: environment[POOL_VARIABLE],
          size: environment[POOL_SIZE_VARIABLE],
        }),
      };

/** A task, as a claim names it: its package and script, `@brute-force-games/room#test`. */
const taskSchema = defaultBranded(
  "PoolTask",
  z.string().min(1, "the task holding a slot"),
).schema();
type PoolTask = Inferred<typeof taskSchema>;

/**
 * The task this process runs, as pnpm names it to a package's script (`npm_package_name`,
 * `npm_lifecycle_event`); Vitest in `root` where it was started some other way.
 */
const taskIn = (environment: NodeJS.ProcessEnv, root: SlotPath): PoolTask => {
  const name = environment.npm_package_name;
  const script = environment.npm_lifecycle_event;
  return taskSchema.parse(
    name === undefined || script === undefined ? `vitest in ${root}` : `${name}#${script}`,
  );
};

/** A moment, in milliseconds since the epoch, or a wait's length. */
const msSchema = counted("a moment or a wait, in milliseconds", z.number().nonnegative());
type Ms = Inferred<typeof msSchema>;

/** A slot's file's text: the process holding it, its task, and since when. */
const claimSchema = z.strictObject({
  pid: counted("the process holding a slot", z.number().int().positive()),
  task: taskSchema,
  since: msSchema,
});
type Claim = Inferred<typeof claimSchema>;

/** A slot file's path, or a folder's. */
type SlotPath = ReturnType<typeof join>;

/** The file system and clock as claiming reads them. */
interface PoolFiles {
  /**
   * Slot `slot` in `folder` claimed for `claim`: made where none is, where its task died, or where
   * `keeper` keeps it (keeper.ts; slice-325).
   */
  readonly claim: (
    folder: SlotPath,
    slot: Pool["size"],
    claim: Claim,
    keeper: Keeper,
  ) => SlotPath | undefined;
  /** Whether slot `slot` in `folder` is free now: no task holds it, or the one that did died. */
  readonly free: (folder: SlotPath, slot: Pool["size"]) => boolean;
  /** Whether `keeper` keeps slot `slot` in `folder` now, between its tasks (slice-325). */
  readonly kept: (folder: SlotPath, slot: Pool["size"], keeper: Keeper) => boolean;
  /** The time now. */
  readonly now: () => Ms;
  /** A pause of `wait` before looking again. */
  readonly pause: (wait: Ms) => void;
}

/**
 * What a task asks of the pool: who it is, how long it usually runs, if it's run before, and the
 * run whose kept slots it may take (slice-325).
 */
interface Asking {
  readonly pid: Claim["pid"];
  readonly task: PoolTask;
  readonly usual: Usual | undefined;
  readonly keeper: Keeper;
}

/** How long a waiting task pauses before looking at the pool again. */
const POLL_MS = msSchema.parse(1000);

/** The most a long suite waits for its share: this fraction of its usual time on one worker. */
const MOST_WAIT_SHARE = 0.1;

/** What a task does with the pool as it is: takes `want` of its free slots, or waits. */
type ShareStep = { readonly kind: "take"; readonly want: Pool["size"] } | { readonly kind: "wait" };

/** The pool as a task looks at it: its free slots, its size, and how long the task has waited. */
interface PoolNow {
  readonly free: Pool["size"];
  readonly size: Pool["size"];
  readonly waited: Ms;
}

/**
 * What a task with `usual` time does with the pool `now`: its share of the pool when that's free;
 * half of what's free with no usual time yet (slice-256c); a long suite waits for its share while
 * its wait is under a tenth of its usual time, then takes what's free; a short one never waits.
 */
const shareStepOf = (now: PoolNow, usual: Usual | undefined): ShareStep => {
  if (usual === undefined) {
    return { kind: "take", want: wantOf(now.free, usual) };
  }
  const want = wantOf(now.size, usual);
  return want > 1 && now.free < want && now.waited < usual.ms * MOST_WAIT_SHARE
    ? { kind: "wait" }
    : { kind: "take", want };
};

/** The free slots a claim tries, in order, how many it wants of them, and what it writes. */
interface Wanted {
  readonly free: readonly Pool["size"][];
  readonly want: Pool["size"];
  readonly claim: Claim;
  readonly keeper: Keeper;
}

/** `want` of the `free` slots of `pool` claimed, passing over any another task took first. */
const claimedOf = (pool: Pool, files: PoolFiles, wanted: Wanted): readonly SlotPath[] => {
  const [slot, ...rest] = wanted.free;
  if (slot === undefined || wanted.want === 0) {
    return [];
  }
  const path = files.claim(pool.folder, slot, wanted.claim, wanted.keeper);
  return path === undefined
    ? claimedOf(pool, files, { ...wanted, free: rest })
    : [path, ...claimedOf(pool, files, { ...wanted, free: rest, want: wanted.want - 1 })];
};

/**
 * What a task claimed: its workers, at least one, the slots to give back, the claim written in
 * each, which it gives back only while that's still there (slice-284), and its wait.
 */
interface Claimed {
  readonly workers: Pool["size"];
  readonly slots: readonly SlotPath[];
  readonly claim: Claim;
  readonly waited: Ms;
}

/** The slots of `pool` a task may take now: those `keeper` keeps first, then the free ones. */
const freeSlots = (pool: Pool, files: PoolFiles, keeper: Keeper): readonly Pool["size"][] => {
  const slots = Array.from({ length: pool.size }, (_, index) => index + 1);
  const kept = slots.filter((slot) => files.kept(pool.folder, slot, keeper));
  return [...kept, ...slots.filter((slot) => files.free(pool.folder, slot))];
};

/** `pool`'s workers claimed for `asking`, having started looking at `started`. */
const claimFrom = (pool: Pool, files: PoolFiles, asking: Asking, started: Ms): Claimed => {
  const free = freeSlots(pool, files, asking.keeper);
  const now = files.now();
  const waited = msSchema.parse(now - started);
  const step = shareStepOf({ free: free.length, size: pool.size, waited }, asking.usual);
  if (step.kind === "wait") {
    files.pause(POLL_MS);
    return claimFrom(pool, files, asking, started);
  }
  const claim = { pid: asking.pid, task: asking.task, since: now };
  const slots = claimedOf(pool, files, { free, want: step.want, claim, keeper: asking.keeper });
  return { workers: Math.max(1, slots.length), slots, claim, waited };
};

/** The workers a task takes from `pool` as it starts, waiting for its share if it's long. */
const claimWorkers = (pool: Pool, files: PoolFiles, asking: Asking): Claimed =>
  claimFrom(pool, files, asking, files.now());

/** A line of the preset's output, naming it. */
const claimLineSchema = defaultBranded(
  "ClaimLine",
  z.string().startsWith("vitest-preset: "),
).schema();
type ClaimLine = Inferred<typeof claimLineSchema>;

/** What a task claimed, in a line of its output (slice-256c), so a check shows the pool working. */
const claimedWords = ({ workers, slots, claim, waited }: Claimed): ClaimLine => {
  const count = `${String(workers)} Vitest worker${workers === 1 ? "" : "s"}`;
  const from = slots.length === 0 ? "every slot of the pool taken" : "from the pool";
  const wait =
    waited < POLL_MS ? "" : `, after waiting ${String(Math.round(waited / 1000))} s for its share`;
  return claimLineSchema.parse(`vitest-preset: ${count} for ${claim.task}, ${from}${wait}`);
};

export type { Asking, Claim, Claimed, Pool, PoolFiles, PoolIn, PoolTask, SlotPath };
export {
  POOL_SIZE_VARIABLE,
  POOL_VARIABLE,
  claimSchema,
  claimedWords,
  claimWorkers,
  msSchema,
  poolIn,
  poolSchema,
  shareStepOf,
  taskIn,
  taskSchema,
};
