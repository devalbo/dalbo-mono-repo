import { NODE_TIMING, scratchFolder, waitOf } from "dalbo-facts/shared-test";
import { readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { describe, expect, it, vi } from "vitest";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { holdingLockBy } from "#src/facts/layout/lock.ts";
import { StoreLocked } from "dalbo-facts";
import { type StoreFolder, STORE_FILES, storeFolderSchema, TEN_SECONDS } from "dalbo-facts";
import { nodeLock } from "dalbo-store-sqlite";
import { lockHolder } from "#tests/helpers/locks/lockHolder.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const holdingLock = holdingLockBy(nodeLock);

/** A store folder of a test's own, empty. */
const storeFolder = () => storeFolderSchema.parse(scratchFolder().folder);

const took = (folder: StoreFolder, waitMs: Parameters<typeof waitOf>[0]) =>
  holdingLock(folder, () => Promise.resolve("took it"), waitOf(waitMs), NODE_TIMING);

/** A lock held here; `letGo` waits for it to be let go. */
interface HeldHere {
  readonly letGo: () => Promise<void>;
}

/** The lock held in this process until `letGo`. */
const heldHere = async (folder: StoreFolder): Promise<HeldHere> => {
  const { promise, resolve } = Promise.withResolvers<void>();
  const held = holdingLock(folder, () => promise, TEN_SECONDS, NODE_TIMING);
  await sleep(20);
  return {
    letGo: async () => {
      resolve();
      await held;
    },
  };
};

/** The lock leaves an empty file and nothing beside it (choice 2). */
const onlyTheLock = (folder: StoreFolder): void => {
  expect(readdirSync(folder)).toStrictEqual([STORE_FILES.lock]);
  expect(statSync(join(folder, STORE_FILES.lock)).size).toBe(0);
};

describe("the lock, in one process (choice 2)", () => {
  it("runs its body, gives what it gave, and lets go however it ends", async () => {
    // Arrange
    const folder = storeFolder();

    // Act, Assert
    await expect(took(folder, 0)).resolves.toBe("took it");
    await expect(
      holdingLock(folder, () => Promise.reject(new Error("refused")), TEN_SECONDS, NODE_TIMING),
    ).rejects.toThrow("refused");
    await expect(took(folder, 0)).resolves.toBe("took it");

    // Assert
    onlyTheLock(folder);
  });

  it("waits for its holder, without stopping it, and is had when it lets go", async () => {
    // Arrange
    const folder = storeFolder();
    const first = await heldHere(folder);

    // Act, Assert
    await expect(took(folder, 60)).rejects.toThrow(StoreLocked);

    // Act
    const second = took(folder, 5000);
    await first.letGo();

    // Assert
    await expect(second).resolves.toBe("took it");
  });
});

describe("the lock, refused in one process (choice 2)", () => {
  it("says, once the wait is out, that another dalbo holds it", async () => {
    // Arrange
    const folder = storeFolder();
    const first = await heldHere(folder);

    // Act, Assert
    await expect(took(folder, 40)).rejects.toThrow(
      `another dalbo holds ${join(folder, STORE_FILES.lock)}, still after 40 ms`,
    );
    await first.letGo();
  });

  it("refuses at once a lock file that isn't one, which nothing else may open (H)", async () => {
    // Arrange
    const folder = storeFolder();
    writeFileSync(join(folder, STORE_FILES.lock), "x".repeat(200));
    const started = Date.now();

    // Act, Assert
    await expect(took(folder, 5000)).rejects.toThrow("file is not a database");
    expect(Date.now() - started).toBeLessThan(1000);
  });
});

describe("the lock, between two processes (choice 2)", () => {
  it("is waited for while another holds it, and had once it lets go", async () => {
    // Arrange
    const folder = storeFolder();
    const other = await lockHolder(folder);

    // Act, Assert
    try {
      await expect(took(folder, 60)).rejects.toThrow(StoreLocked);
    } finally {
      await other.release();
    }
    await expect(took(folder, 0)).resolves.toBe("took it");

    // Assert
    onlyTheLock(folder);
  });

  it("is had after its holder is killed, leaving nothing behind", async () => {
    // Arrange
    const folder = storeFolder();
    const other = await lockHolder(folder);

    // Act, Assert
    await expect(took(folder, 60)).rejects.toThrow(StoreLocked);

    // Arrange
    await other.kill();

    // Act, Assert
    await expect(took(folder, 1000)).resolves.toBe("took it");

    // Assert
    onlyTheLock(folder);
  });
});
