import { chmodSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { type LockWait, type StoreFolder, StoreLocked, TEN_SECONDS } from "dalbo-facts";
import { NODE_TIMING, waitOf } from "dalbo-facts/shared-test";
import { StoreUnwritableError } from "dalbo-store-interface";
import { DALBO_SQLITE, sqliteKeeping } from "dalbo-store-sqlite";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { churningStore } from "#tests/helpers/busyStores.ts";
import { LISTS } from "#tests/helpers/listed.ts";
import { emptyPlace } from "#tests/helpers/madeFile.ts";

/** SQLite's list asked for where it can't be had, or not just now (slice-062, Design 2). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const FIVE = { is: "list", migrations: LISTS.five };

const keptIn = (folder: StoreFolder, lockWait: LockWait) =>
  sqliteKeeping(DALBO_SQLITE, { lockWait, timing: NODE_TIMING })(folder);

describe("a good file that can't be had just now", () => {
  it("isn't called broken where it can't be written", async () => {
    // Arrange
    const { folder, file } = emptyPlace();
    const kept = keptIn(folder, TEN_SECONDS);
    await kept.broughtUp();
    chmodSync(file, 0o444);

    // Act, Assert
    await expect(kept.listFound()).rejects.toThrow(StoreUnwritableError);
  });
  it("is said to be held, once the wait is out", async () => {
    // Arrange
    const { folder, file } = emptyPlace();
    const kept = keptIn(folder, waitOf(30));
    await kept.broughtUp();
    using holder = new DatabaseSync(file);
    holder.exec("PRAGMA locking_mode = EXCLUSIVE; BEGIN EXCLUSIVE");

    // Act, Assert
    await expect(kept.listFound()).rejects.toThrow(StoreLocked);
  });
  it("has its whole list, each time, beside one that writes, checkpoints, closes and opens without pause", async () => {
    // Arrange
    const { folder, file } = emptyPlace();
    const churning = await churningStore(file, LISTS.five);
    const kept = keptIn(folder, TEN_SECONDS);
    const found = new Set<ReturnType<typeof JSON.stringify>>();
    const until = Date.now() + 1000;

    // Act
    while (Date.now() < until) {
      const list = await kept.listFound();
      found.add(JSON.stringify(list));
    }
    await churning.release();

    // Assert
    expect([...found]).toStrictEqual([JSON.stringify(FIVE)]);
  });
});
