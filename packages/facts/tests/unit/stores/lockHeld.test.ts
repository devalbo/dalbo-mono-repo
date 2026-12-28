import { timedBy, toldBy } from "../../../shared-test/locks/timed.ts";
import { describe, expect, expectTypeOf, it } from "vitest";
import { holdLock, lockedOver, type LockHold } from "../../../src/stores/lockHeld.ts";
import { StoreLocked } from "../../../src/stores/storeLocked.ts";
import { storeFolderSchema } from "../../../src/stores/storeWhere.ts";
import { memoryLock, steppedClock, waitOf } from "../../../shared-test/locks/memoryLock.ts";
import { TEN_SECONDS } from "../../../src/stores/lockWait.ts";

const folder = storeFolderSchema.parse("/stores/a");

/** The body that only says it ran, holding `hold`'s folder. */
const ran = (hold: LockHold) => Promise.resolve(`ran under ${hold.folder}`);

/** A clock whose third sleep lets the holder go: `release`, or nothing where it was never had. */
const lettingGo = (
  release: Awaited<ReturnType<ReturnType<typeof memoryLock>["port"]["tryTake"]>>,
) => {
  const clock = steppedClock(0, () => {
    if (clock.slept.length === 3) void release?.();
  });
  return clock;
};

describe("holdLock, held and let go (chosen 2)", () => {
  it("runs its body given the hold, gives what it gave, and lets go", async () => {
    const lock = memoryLock();
    expect(await holdLock(lock.port, timedBy(steppedClock()), folder, ran, TEN_SECONDS)).toBe(
      "ran under /stores/a",
    );
    expect(lock.held.size).toBe(0);
  });

  it("lets go when its body fails, and says the failure", async () => {
    const lock = memoryLock();
    const failing = holdLock(
      lock.port,
      timedBy(steppedClock()),
      folder,
      () => Promise.reject(new Error("refused")),
      TEN_SECONDS,
    );
    await expect(failing).rejects.toThrow("refused");
    expect(lock.held.size).toBe(0);
  });

  it("holds the lock while its body runs", async () => {
    const lock = memoryLock();
    const seen = await holdLock(
      lock.port,
      timedBy(steppedClock()),
      folder,
      () => Promise.resolve([...lock.held]),
      TEN_SECONDS,
    );
    expect(seen).toEqual([folder]);
  });
});

describe("holdLock, waiting by the clock (Design 11)", () => {
  it("is refused STORE_LOCKED once the wait is out, trying every 20 ms", async () => {
    const lock = memoryLock();
    const clock = steppedClock(1000);
    await lock.port.tryTake(folder);
    const refused = holdLock(lock.port, timedBy(clock), folder, ran, waitOf(100));
    await expect(refused).rejects.toThrow(new StoreLocked(folder, waitOf(100).ms(), "folder"));
    await expect(holdLock(lock.port, timedBy(clock), folder, ran, waitOf(100))).rejects.toThrow(
      "another dalbo holds /stores/a/dalbo-store.lock, still after 100 ms",
    );
    expect(clock.slept.slice(0, 5)).toEqual([20, 20, 20, 20, 20]);
    expect(lock.tries()).toBe(1 + 6 + 6);
  });

  it("is had once its holder lets go during the wait", async () => {
    const lock = memoryLock();
    const release = await lock.port.tryTake(folder);
    const clock = lettingGo(release);
    expect(await holdLock(lock.port, timedBy(clock), folder, ran, waitOf(1000))).toBe(
      "ran under /stores/a",
    );
    expect(clock.slept).toEqual([20, 20, 20]);
  });
});

describe("holdLock, waiting under its own hold (Design 11)", () => {
  it("waits, under its own hold, as any other take does: never had by counting", async () => {
    const lock = memoryLock();
    const clock = steppedClock();
    const nested = holdLock(
      lock.port,
      timedBy(clock),
      folder,
      () => holdLock(lock.port, timedBy(clock), folder, ran, waitOf(40)),
      TEN_SECONDS,
    );
    await expect(nested).rejects.toThrow(StoreLocked);
    expect(lock.held.size).toBe(0);
  });
});

describe("the folder's lock, told (slice-033a)", () => {
  it("its wait as it's had, and its hold once it's let go, however the body ends", async () => {
    const lock = memoryLock();
    const release = await lock.port.tryTake(folder);
    const clock = lettingGo(release);
    const { timing, told } = toldBy(clock);
    const failing = holdLock(
      lock.port,
      timing,
      folder,
      async () => {
        await clock.sleep(7);
        throw new Error("refused");
      },
      waitOf(1000),
    );
    await expect(failing).rejects.toThrow("refused");
    expect(told).toEqual([
      { what: "waited", lock: "folder", ms: 60 },
      { what: "held", lock: "folder", ms: 7 },
    ]);
  });

  it("its wait, then the refusal, and no hold", async () => {
    const lock = memoryLock();
    await lock.port.tryTake(folder);
    const { timing, told } = toldBy(steppedClock());
    await expect(holdLock(lock.port, timing, folder, ran, waitOf(40))).rejects.toThrow(StoreLocked);
    expect(told).toEqual([
      { what: "waited", lock: "folder", ms: 40 },
      { what: "refused", lock: "folder", ms: null },
    ]);
  });
});

describe("a hold, made by holdLock alone (chosen 2)", () => {
  it("can't be made of a folder by hand", () => {
    expectTypeOf<{ readonly folder: typeof folder }>().not.toExtend<LockHold>();
  });
});

/** A store's locking over a lock whose takes are counted, opened under `held`. */
const over = (held: LockHold | null) => {
  const lock = memoryLock();
  const timing = timedBy(steppedClock());
  return { lock, ...lockedOver({ folder, held, lock: lock.port, timing, lockWait: waitOf(0) }) };
};

describe("a store that takes its folder's lock itself (slice-033)", () => {
  it("takes the lock for each write, and once for all those in its exclusive", async () => {
    const { lock, locking, exclusive } = over(null);
    expect(await locking(ran)).toBe("ran under /stores/a");
    await locking(ran);
    expect(lock.tries()).toBe(2);
    expect(await exclusive(() => locking(ran))).toBe("ran under /stores/a");
    expect(lock.tries()).toBe(3);
  });

  it("takes it again after an exclusive that failed", async () => {
    const { lock, locking, exclusive } = over(null);
    await expect(exclusive(() => Promise.reject(new Error("refused")))).rejects.toThrow("refused");
    expect(lock.held.size).toBe(0);
    await locking(ran);
    expect(lock.tries()).toBe(2);
  });

  it("never takes it when opened under a hold", async () => {
    const given = memoryLock();
    const tries = await holdLock(
      given.port,
      timedBy(steppedClock()),
      folder,
      async (hold) => {
        const { lock, locking, exclusive } = over(hold);
        await exclusive(() => locking(ran));
        return lock.tries();
      },
      TEN_SECONDS,
    );
    expect(tries).toBe(0);
  });
});
