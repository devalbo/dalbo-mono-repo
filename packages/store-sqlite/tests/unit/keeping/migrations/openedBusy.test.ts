import { copyFileSync } from "node:fs";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { TEN_SECONDS } from "dalbo-facts";
import { NODE_TIMING } from "dalbo-facts/shared-test";
import { DALBO_SQLITE, openSqliteStore, type SqliteFile } from "dalbo-store-sqlite";
import { describe, expect, it, vi } from "vitest";
import { churningStore, holdingStore } from "#tests/helpers/busyStores.ts";
import { LISTS } from "#tests/helpers/listed.ts";
import { unmadeFile } from "#tests/helpers/madeFile.ts";

/** A good store opened as others open and close it: it waits, and is never called broken (slice-062, Validation). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/** `file` opened and closed for a second; what it's refused with is thrown. */
const openedForASecond = async (file: SqliteFile): Promise<void> => {
  const until = Date.now() + 1000;
  while (Date.now() < until) {
    const store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING);
    await store[Symbol.asyncDispose]();
  }
};

describe("a good store, opened beside one that's the last to close it, over and over", () => {
  it("is opened each time", async () => {
    // Arrange
    const file = unmadeFile();
    const churning = await churningStore(file, LISTS.own);

    // Act
    const opening = openedForASecond(file);

    // Assert
    await expect(opening).resolves.toBeUndefined();
    await churning.release();
  });
});

describe("a good store, its last user stopped with its -wal left", () => {
  it("is opened by each of those that come to it at once, one of them recovering it", async () => {
    // Arrange
    const [live, left] = [unmadeFile(), unmadeFile()];
    const holding = await holdingStore(live, LISTS.own);
    copyFileSync(live, left);
    copyFileSync(`${live}-wal`, `${left}-wal`);
    await holding.release();
    const churning = churningStore(left, []);

    // Act
    const opening = openedForASecond(left);

    // Assert
    await expect(opening).resolves.toBeUndefined();
    const other = await churning;
    await other.release();
  });
});
