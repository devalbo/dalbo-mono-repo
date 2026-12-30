import { lockedBySomebody, timedBy, toldBy, UNTOLD } from "#shared-test/locks/timed.ts";
import { describe, expect, expectTypeOf, it } from "vitest";
import { holdLock, lockedOver, type LockHold } from "#src/stores/lockHeld.ts";
import { StoreLocked } from "#src/stores/storeLocked.ts";
import { storeFolderSchema } from "#src/stores/storeWhere.ts";
import { memoryLock, steppedClock, waitOf } from "#shared-test/locks/memoryLock.ts";
import { TEN_SECONDS } from "#src/stores/lockWait.ts";
import type { LockTiming } from "#src/basics/lockTiming.ts";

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
    // Arrange
    const lock = memoryLock();

    // Act, Assert
    await expect(
      holdLock(
        { lock: lock.port, timing: timedBy(steppedClock()), folder, lockWait: TEN_SECONDS },
        ran,
      ),
    ).resolves.toBe("ran under /stores/a");
    expect(lock.held.size).toBe(0);
  });

  it("lets go when its body fails, and says the failure", async () => {
    // Arrange
    const lock = memoryLock();

    // Act
    const failing = holdLock(
      { lock: lock.port, timing: timedBy(steppedClock()), folder, lockWait: TEN_SECONDS },
      () => Promise.reject(new Error("refused")),
    );

    // Assert
    await expect(failing).rejects.toThrow("refused");
    expect(lock.held.size).toBe(0);
  });

  it("holds the lock while its body runs", async () => {
    // Arrange
    const lock = memoryLock();

    // Act
    const seen = await holdLock(
      { lock: lock.port, timing: timedBy(steppedClock()), folder, lockWait: TEN_SECONDS },
      () => Promise.resolve([...lock.held]),
    );

    // Assert
    expect(seen).toStrictEqual([folder]);
  });
});

describe("holdLock, waiting by the clock (Design 11)", () => {
  it("is refused STORE_LOCKED once the wait is out, trying every 20 ms", async () => {
    // Arrange
    const lock = memoryLock();
    const clock = steppedClock(1000);
    await lock.port.tryTake(folder);

    // Act
    const refused = holdLock(
      { lock: lock.port, timing: timedBy(clock), folder, lockWait: waitOf(100) },
      ran,
    );

    // Assert
    await expect(refused).rejects.toThrow(lockedBySomebody(folder, waitOf(100).ms(), "folder"));

    // Act, Assert
    await expect(
      holdLock({ lock: lock.port, timing: timedBy(clock), folder, lockWait: waitOf(100) }, ran),
    ).rejects.toThrow("another dalbo holds /stores/a/dalbo-store.lock, still after 100 ms");
    expect(clock.slept.slice(0, 5)).toStrictEqual([20, 20, 20, 20, 20]);
    expect(lock.tries()).toBe(1 + 6 + 6);
  });

  it("is had once its holder lets go during the wait", async () => {
    // Arrange
    const lock = memoryLock();
    const release = await lock.port.tryTake(folder);
    const clock = lettingGo(release);

    // Act, Assert
    await expect(
      holdLock({ lock: lock.port, timing: timedBy(clock), folder, lockWait: waitOf(1000) }, ran),
    ).resolves.toBe("ran under /stores/a");
    expect(clock.slept).toStrictEqual([20, 20, 20]);
  });
});

describe("holdLock, waiting under its own hold (Design 11)", () => {
  it("waits, under its own hold, as any other take does: never had by counting", async () => {
    // Arrange
    const lock = memoryLock();
    const clock = steppedClock();

    // Act
    const nested = holdLock(
      { lock: lock.port, timing: timedBy(clock), folder, lockWait: TEN_SECONDS },
      () =>
        holdLock({ lock: lock.port, timing: timedBy(clock), folder, lockWait: waitOf(40) }, ran),
    );

    // Assert
    await expect(nested).rejects.toThrow(StoreLocked);
    expect(lock.held.size).toBe(0);
  });
});

describe("the folder's lock, told (slice-033a)", () => {
  it("its wait as it's had, and its hold once it's let go, however the body ends", async () => {
    // Arrange
    const lock = memoryLock();
    const release = await lock.port.tryTake(folder);
    const clock = lettingGo(release);
    const { timing, told } = toldBy(clock);

    // Act
    const failing = holdLock(
      { lock: lock.port, timing, folder, lockWait: waitOf(1000) },
      async () => {
        await clock.sleep(7);
        throw new Error("refused");
      },
    );

    // Assert
    await expect(failing).rejects.toThrow("refused");
    expect(told).toStrictEqual([
      { what: "waited", lock: "folder", ms: 60 },
      { what: "held", lock: "folder", ms: 7 },
    ]);
  });

  it("its wait, then the refusal, and no hold", async () => {
    // Arrange
    const lock = memoryLock();
    await lock.port.tryTake(folder);
    const { timing, told } = toldBy(steppedClock());

    // Act, Assert
    await expect(
      holdLock({ lock: lock.port, timing, folder, lockWait: waitOf(40) }, ran),
    ).rejects.toThrow(StoreLocked);
    expect(told).toStrictEqual([
      { what: "waited", lock: "folder", ms: 40 },
      { what: "refused", lock: "folder", ms: null },
    ]);
  });
});

describe("the folder's lock, as its hold is told (slice-033a)", () => {
  it("is told once nobody has the lock any more", async () => {
    // Arrange
    const lock = memoryLock();
    const heldAsTold = new Set<number>();
    const timing: LockTiming = {
      ...timedBy(steppedClock()),
      times: {
        ...UNTOLD,
        held: () => {
          heldAsTold.add(lock.held.size);
        },
      },
    };

    // Act
    await holdLock({ lock: lock.port, timing, folder, lockWait: TEN_SECONDS }, ran);

    // Assert
    expect([...heldAsTold]).toStrictEqual([0]);
  });
});

describe("a hold, made by holdLock alone (chosen 2)", () => {
  it("can't be made of a folder by hand", () => {
    // Assert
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
    // Arrange
    const { lock, locking, exclusive } = over(null);

    // Act, Assert
    await expect(locking(ran)).resolves.toBe("ran under /stores/a");

    // Act
    await locking(ran);

    // Assert
    expect(lock.tries()).toBe(2);

    // Act, Assert
    await expect(exclusive(() => locking(ran))).resolves.toBe("ran under /stores/a");
    expect(lock.tries()).toBe(3);
  });
});

describe("a store that takes its folder's lock itself, after a failure or under a hold (slice-033)", () => {
  it("takes it again after an exclusive that failed", async () => {
    // Arrange
    const { lock, locking, exclusive } = over(null);

    // Act, Assert
    await expect(exclusive(() => Promise.reject(new Error("refused")))).rejects.toThrow("refused");
    expect(lock.held.size).toBe(0);

    // Act
    await locking(ran);

    // Assert
    expect(lock.tries()).toBe(2);
  });

  it("never takes it when opened under a hold", async () => {
    // Arrange
    const given = memoryLock();

    // Act
    const tries = await holdLock(
      { lock: given.port, timing: timedBy(steppedClock()), folder, lockWait: TEN_SECONDS },
      async (hold) => {
        const { lock, locking, exclusive } = over(hold);
        await exclusive(() => locking(ran));
        return lock.tries();
      },
    );

    // Assert
    expect(tries).toBe(0);
  });
});
