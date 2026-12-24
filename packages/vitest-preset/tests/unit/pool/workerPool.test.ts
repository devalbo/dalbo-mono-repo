import { NO_KEEPER, POOL_SIZE_VARIABLE, POOL_VARIABLE } from "@brute-force-games/vitest-preset";
import type { Claim, Keeper } from "@brute-force-games/vitest-preset";
import { describe, expect, it, vi } from "vitest";
import type { Mock } from "vitest";
import {
  claimedWords,
  claimWorkers,
  poolIn,
  poolSchema,
  shareStepOf,
  taskIn,
} from "../src/workerPool.ts";
import type { Asking, Claimed, Pool, PoolFiles, SlotPath } from "../src/workerPool.ts";

/**
 * A task's Vitest workers, claimed from the one pool as it starts (src/workerPool.ts; roadmap
 * slice-282): its share by its usual time, a long suite waiting a tenth of that for its share.
 */

const POOL = poolSchema.parse({ folder: "pool", size: 11 });

/** A suite's usual time. */
type Usual = NonNullable<Asking["usual"]>;

/** A suite's usual time: `ms` of tests over `files` files. */
const usualOf = (ms: Usual["ms"], files: Usual["files"]): Usual => ({ ms, files });

/** The cheating-host suite: 466 s on one worker, over 34 files. */
const LONG = usualOf(466_000, 34);

/** A suite of a few seconds. */
const SHORT = usualOf(3000, 12);

/** Slot `slot`'s path in `folder`, as the stand-in names it. */
const slotAt = (folder: SlotPath, slot: Pool["size"]): SlotPath => `${folder}/slot-${String(slot)}`;

/** Pool files stood in, and what they were asked: each claim and each pause. */
interface StoodIn {
  readonly files: PoolFiles;
  readonly claim: Mock<PoolFiles["claim"]>;
  readonly pause: Mock<PoolFiles["pause"]>;
}

/**
 * Pool files stood in: `freeAt` gives the free slots after each pause, the last staying; every
 * slot tried is claimed; the clock, from 1000, moves only when a task pauses.
 */
const standIn = (freeAt: readonly Pool["size"][]): StoodIn => {
  const pause = vi.fn<PoolFiles["pause"]>();
  const claim = vi.fn<PoolFiles["claim"]>(slotAt);
  const waited = (): Pool["size"] => pause.mock.calls.length;
  const files: PoolFiles = {
    claim,
    free: (_, slot) => slot <= (freeAt[Math.min(waited(), freeAt.length - 1)] ?? 0),
    kept: () => false,
    now: () => 1000 + waited() * 1000,
    pause,
  };
  return { files, claim, pause };
};

/** Pool files where four slots read free, the first taken by another task before it's claimed. */
const RACED: PoolFiles = {
  ...standIn([4]).files,
  claim: (folder, slot) => (slot === 1 ? undefined : slotAt(folder, slot)),
};

/** The cheating-host suite's task. */
const TASK = taskIn(
  {
    npm_package_name: "@brute-force-games/misbehavior-cheating-host",
    npm_lifecycle_event: "test:integration",
  },
  "/p",
);

/** What the cheating-host suite asks, by its usual time, if it has one. */
const askingOf = (usual?: Usual): Asking => ({ pid: 412, task: TASK, usual, keeper: NO_KEEPER });

describe("a task's share of the pool", () => {
  it.each([
    { what: "half what's free, with no usual time yet", free: 6, usual: undefined, want: 3 },
    { what: "its share, when that's free", free: 11, usual: LONG, want: 11 },
    { what: "one, for a short suite, even with none free", free: 0, usual: SHORT, want: 1 },
    { what: "what's free, once it's waited a tenth of its time", free: 2, usual: LONG, want: 11 },
  ])("takes $what", ({ free, usual, want }) => {
    // Act
    const step = shareStepOf({ free, size: POOL.size, waited: 46_600 }, usual);

    // Assert
    expect(step).toStrictEqual({ kind: "take", want });
  });

  it("waits for a long suite's share while its wait is under a tenth of its usual time", () => {
    // Act
    const step = shareStepOf({ free: 2, size: POOL.size, waited: 46_599 }, LONG);

    // Assert
    expect(step).toStrictEqual({ kind: "wait" });
  });
});

describe("a task's workers, claimed at once", () => {
  it("takes its share when it's free, each slot naming its task", () => {
    // Arrange: a long suite of 3 files wants 3 slots.
    const { files, claim } = standIn([11]);

    // Act
    const claimed = claimWorkers(POOL, files, askingOf(usualOf(LONG.ms, 3)));

    // Assert
    const named: Claim = { pid: 412, task: TASK, since: 1000 };

    expect({ claimed, claims: claim.mock.calls }).toStrictEqual({
      claimed: {
        workers: 3,
        slots: ["pool/slot-1", "pool/slot-2", "pool/slot-3"],
        claim: named,
        waited: 0,
      },
      claims: [1, 2, 3].map((slot) => ["pool", slot, named, NO_KEEPER]),
    });
  });

  it("takes the slots its run keeps before the free ones", () => {
    // Arrange: slots 1 to 4 free, and slot 9 kept by the task's run.
    const keeper: Keeper = { kind: "run", pid: 7, keeps: 8 };
    const kept = vi.fn<PoolFiles["kept"]>((_, slot) => slot === 9);
    const files: PoolFiles = { ...standIn([4]).files, kept };

    // Act
    const claimed = claimWorkers(POOL, files, { ...askingOf(usualOf(LONG.ms, 3)), keeper });

    // Assert
    expect({ slots: claimed.slots, asked: kept.mock.lastCall }).toStrictEqual({
      slots: ["pool/slot-9", "pool/slot-1", "pool/slot-2"],
      asked: ["pool", 11, keeper],
    });
  });

  it("passes over a free slot another task took first, for the next free one", () => {
    // Act
    const claimed = claimWorkers(POOL, RACED, askingOf());

    // Assert
    expect(claimed.slots).toStrictEqual(["pool/slot-2", "pool/slot-3"]);
  });
});

describe("a long suite's workers, waited for", () => {
  it("waits for its share, a second at a time, and takes it once it's free", () => {
    // Arrange: 1 slot free, then 5, then all 11.
    const { files, pause } = standIn([1, 5, 11]);

    // Act
    const claimed = claimWorkers(POOL, files, askingOf(LONG));

    // Assert
    expect({
      workers: claimed.workers,
      waited: claimed.waited,
      paused: pause.mock.calls,
    }).toStrictEqual({ workers: 11, waited: 2000, paused: [[1000], [1000]] });
  });

  it("takes what's free once it's waited a tenth of its usual time", () => {
    // Arrange: a suite of 60 s on one worker wants 6 slots, and waits 6 s at most.
    const { files } = standIn([2]);

    // Act
    const claimed = claimWorkers(POOL, files, askingOf(usualOf(60_000, 20)));

    // Assert
    expect({ workers: claimed.workers, waited: claimed.waited }).toStrictEqual({
      workers: 2,
      waited: 6000,
    });
  });
});

describe("the pool, from a task's environment", () => {
  it("is none outside a check, and the one merge:check names inside one", () => {
    // Act, Assert
    expect([
      poolIn({}),
      poolIn({ [POOL_VARIABLE]: "/git/bfg-loadlock/pool", [POOL_SIZE_VARIABLE]: "11" }),
    ]).toStrictEqual([
      { kind: "none" },
      { kind: "pool", pool: { folder: "/git/bfg-loadlock/pool", size: 11 } },
    ]);
  });

  it("names the task by its package and script, or by its folder where pnpm didn't start it", () => {
    // Act, Assert
    expect([
      taskIn({ npm_package_name: "@brute-force-games/room", npm_lifecycle_event: "test" }, "/p"),
      taskIn({}, "/repo/packages/room"),
    ]).toStrictEqual(["@brute-force-games/room#test", "vitest in /repo/packages/room"]);
  });
});

/** A claim of `slots` by the cheating-host suite, after `waited`. */
const claimOf = (slots: readonly SlotPath[], waited: Claimed["waited"]): Claimed => ({
  workers: Math.max(1, slots.length),
  slots,
  claim: { pid: 412, task: TASK, since: 1000 },
  waited,
});

describe("what a task claimed, said", () => {
  it.each([
    {
      claimed: claimOf(["a", "b"], 0),
      said: "vitest-preset: 2 Vitest workers for @brute-force-games/misbehavior-cheating-host#test:integration, from the pool",
    },
    {
      claimed: claimOf(["a"], 45_400),
      said: "vitest-preset: 1 Vitest worker for @brute-force-games/misbehavior-cheating-host#test:integration, from the pool, after waiting 45 s for its share",
    },
    {
      claimed: claimOf([], 0),
      said: "vitest-preset: 1 Vitest worker for @brute-force-games/misbehavior-cheating-host#test:integration, every slot of the pool taken",
    },
  ])("says $said", ({ claimed, said }) => {
    // Act
    const words = claimedWords(claimed);

    // Assert
    expect(words).toBe(said);
  });
});
