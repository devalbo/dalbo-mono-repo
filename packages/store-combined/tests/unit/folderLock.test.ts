import { JSONL_FS } from "dalbo-facts";
import { sliceAddedFact } from "dalbo-facts/shared-test";
import { lockedInMemory, TAKES_BACK_FOLDER } from "dalbo-store-interface/shared-test";
import { describe, expect, it, vi } from "vitest";
import { combining, togetherBy, TRIO } from "#tests/helpers/together.ts";

/** The store folder's lock, which every set's write takes before the held store's (slice-062f, Design 2). */

const FACT = sliceAddedFact({});

/** SQLite and Evolu, which have no lock of the folder's between them, and what was asked of SQLite. */
const pair = () => {
  const { lock, ...locked } = lockedInMemory();
  const atSqlite = vi.fn<() => Promise<void>>().mockResolvedValue();
  const together = togetherBy({ atSqlite }, ["sqlite", "evolu"], { ...combining(), locked });
  return { ...together, folderLock: lock, atSqlite };
};

describe("a set with no store that takes the folder's lock", () => {
  it("waits for another that has it, then says so, SQLite never asked", async () => {
    // Arrange
    const { parity, holding, folderLock, atSqlite } = pair();
    await folderLock.port.tryTake(TAKES_BACK_FOLDER);

    // Act
    const ended = await Promise.allSettled([
      parity.write([FACT]),
      parity.exclusive(() => Promise.resolve()),
      parity.writeUnderWayEnds(),
    ]);

    // Assert
    expect(ended).toMatchObject(
      ended.map(() => ({ status: "rejected", reason: { held: "folder" } })),
    );
    expect(atSqlite).not.toHaveBeenCalled();
    expect(holding()).toStrictEqual([]);
  });

  it("takes it once for a body and the write in it, and lets it go", async () => {
    // Arrange
    const { parity, holding, folderLock } = pair();

    // Act
    await parity.exclusive(async () => {
      await parity.write([FACT]);
    });
    const after = await folderLock.port.tryTake(TAKES_BACK_FOLDER);

    // Assert
    expect(holding()).toStrictEqual(["sqlite", "evolu"]);
    expect(after).not.toBeNull();
  });
});

describe("a set with a store that takes it", () => {
  it("takes it by that store alone, or it would wait for itself", async () => {
    // Arrange
    const { lock, ...locked } = lockedInMemory();
    await lock.port.tryTake(TAKES_BACK_FOLDER);
    const { parity, holding } = togetherBy({}, TRIO, { ...combining(), locked });

    // Act
    await parity.write([FACT]);

    // Assert
    expect(holding()).toStrictEqual(["sqlite", "evolu", JSONL_FS]);
  });
});
