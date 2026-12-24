import type { join } from "node:path";
import type { Inferred } from "dalbo-brands";
import type { PoolClaim, WaitingLine, workersSchema } from "./workerPool.contract.ts";
import type { Asked } from "./usualTime.ts";

/**
 * A suite's Vitest workers, claimed from the machine's one pool as it starts, and given back as it ends: each a slot
 * file, made only where none is. A short suite never waits. A long one waits a while for all it wants, and then however
 * long it takes for its least. From bfg-mono-repo's workerPool.ts at 7ce6e0de0. Ours: the least, a workspace's own
 * limit, and a suite that comes out with fewer than it waited for gives them all back (slice-031h).
 */

export type Workers = Inferred<typeof workersSchema>;
/** A slot, from 1. */
export type Slot = Workers;
/** A slot file's path, or its folder's. */
export type SlotPath = ReturnType<typeof join>;
type Ms = PoolClaim["since"];

/** The file system and the clock, as claiming reads them. */
export interface PoolFiles {
  /** Slot `slot` made in `folder`, holding `claim`; false where another suite holds it. */
  readonly claim: (folder: SlotPath, slot: Slot, claim: PoolClaim) => boolean;
  /** Who holds slot `slot`; none where it's free. */
  readonly holder: (folder: SlotPath, slot: Slot) => PoolClaim | undefined;
  /** Slot `slot` free again, where `claim` is still what's in it. */
  readonly giveBack: (folder: SlotPath, slot: Slot, claim: PoolClaim) => void;
  readonly now: () => Ms;
  readonly pause: (wait: Ms) => void;
}

/** A folder of slots, and how many there are. */
export interface Pool {
  readonly folder: SlotPath;
  readonly size: Workers;
}

/** The pools a worker needs a slot in: a workspace's own first, where it has a limit, and the machine's last. */
export type Pools = readonly [...workspace: Pool[], machine: Pool];

/** A suite asking: who it is, and what for. */
export interface Asking extends Asked {
  readonly who: Omit<PoolClaim, "since">;
  /** Told each line a long wait says. */
  readonly say: (line: ReturnType<WaitingLine>) => void;
  readonly waitingLine: WaitingLine;
}

export interface Claimed {
  readonly workers: Workers;
  readonly claim: PoolClaim;
  readonly giveBack: () => void;
}

const LOOK_AGAIN_MS = 1000;
const SAID_EACH_MS = 60_000;

/** A slot held in one pool. */
interface Held {
  readonly folder: SlotPath;
  readonly slot: Slot;
}

const slotsOf = ({ size }: Pool): readonly Slot[] =>
  Array.from({ length: size }, (_, index) => index + 1);

const holdersIn = (files: PoolFiles, pool: Pool): readonly PoolClaim[] =>
  slotsOf(pool).flatMap((slot) => files.holder(pool.folder, slot) ?? []);

const givenBack = (files: PoolFiles, held: readonly Held[], claim: PoolClaim): void => {
  for (const { folder, slot } of held) files.giveBack(folder, slot, claim);
};

/** A slot for one worker in each pool, or none in any. */
const oneWorker = (
  files: PoolFiles,
  pools: readonly Pool[],
  claim: PoolClaim,
): readonly Held[] | undefined => {
  const held: Held[] = [];
  try {
    for (const pool of pools) {
      const slot = slotsOf(pool).find((each) => files.claim(pool.folder, each, claim));
      if (slot === undefined) {
        givenBack(files, held, claim);
        return undefined;
      }
      held.push({ folder: pool.folder, slot });
    }
    return held;
  } catch (error) {
    givenBack(files, held, claim);
    throw error;
  }
};

/** Up to `want` workers' slots; all given back where the pool itself fails on the way. */
const upTo = (
  want: Workers,
  files: PoolFiles,
  pools: Pools,
  claim: PoolClaim,
): readonly (readonly Held[])[] => {
  const workers: (readonly Held[])[] = [];
  try {
    while (workers.length < want) {
      const worker = oneWorker(files, pools, claim);
      if (worker === undefined) break;
      workers.push(worker);
    }
    return workers;
  } catch (error) {
    givenBack(files, workers.flat(), claim);
    throw error;
  }
};

/** The workers a suite starts with, at least one, claimed from `pools`; it waits here for them, if it's long. */
export const claimWorkers = (pools: Pools, files: PoolFiles, asking: Asking): Claimed => {
  const started = files.now();
  let said = started;
  for (;;) {
    const now = files.now();
    const { want, least = 0, patience } = asking;
    const waitsFor = least > 0 && now - started < patience ? want : least;
    const looked = pools.map((pool) => ({ size: pool.size, holders: holdersIn(files, pool) }));
    const enoughFree = looked.every(({ size, holders }) => size - holders.length >= waitsFor);
    if (enoughFree) {
      const claim = { ...asking.who, since: now };
      const workers = upTo(want, files, pools, claim);
      if (workers.length >= waitsFor) {
        return {
          workers: Math.max(1, workers.length),
          claim,
          giveBack: () => {
            givenBack(files, workers.flat(), claim);
          },
        };
      }
      // Another suite took some meanwhile. Held on to, two such would wait for each other for good.
      givenBack(files, workers.flat(), claim);
    }
    if (now - said >= SAID_EACH_MS) {
      asking.say(
        asking.waitingLine(
          waitsFor,
          looked.flatMap(({ holders }) => holders),
        ),
      );
      said = now;
    }
    // Never the same time as another suite's, or the two would meet again.
    files.pause(enoughFree ? Math.random() * LOOK_AGAIN_MS : LOOK_AGAIN_MS);
  }
};
