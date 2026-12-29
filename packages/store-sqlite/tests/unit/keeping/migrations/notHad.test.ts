import { chmodSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import {
  agentSchema,
  type LockWait,
  type StoreFolder,
  StoreLocked,
  TEN_SECONDS,
} from "dalbo-facts";
import { NODE_TIMING, waitOf } from "dalbo-facts/shared-test";
import { StoreUnwritableError } from "dalbo-store-interface";
import { DALBO_SQLITE, sqliteKeeping } from "dalbo-store-sqlite";
import { describe, expect, it } from "vitest";
import { emptyPlace } from "#tests/helpers/madeFile.ts";

/** SQLite's list asked for where it can't be had, or not just now (slice-062, Design 2). */

const AUTHOR = agentSchema.parse("cl-rv1");
const keptIn = (folder: StoreFolder, lockWait: LockWait) =>
  sqliteKeeping(DALBO_SQLITE, { lockWait, timing: NODE_TIMING })(folder);

describe("a good file that can't be had just now", () => {
  it("isn't called broken where it can't be written", async () => {
    // Arrange
    const { folder, file } = emptyPlace();
    const kept = keptIn(folder, TEN_SECONDS);
    await kept.madeFor(AUTHOR);
    chmodSync(file, 0o444);

    // Act, Assert
    await expect(kept.listFound()).rejects.toThrow(StoreUnwritableError);
  });
  it("is said to be held, once the wait is out", async () => {
    // Arrange
    const { folder, file } = emptyPlace();
    const kept = keptIn(folder, waitOf(30));
    await kept.madeFor(AUTHOR);
    using holder = new DatabaseSync(file);
    holder.exec("PRAGMA locking_mode = EXCLUSIVE; BEGIN EXCLUSIVE");

    // Act, Assert
    await expect(kept.listFound()).rejects.toThrow(StoreLocked);
  });
});
