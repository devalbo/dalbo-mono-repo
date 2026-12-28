import { writeFileSync } from "node:fs";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { bringUpIn } from "#src/facts/layout/bringUp.ts";
import { rewriteOld } from "#src/facts/migrating/rewrite.ts";
import { leftOf, stoppedBackupIn } from "#src/facts/migrating/stoppedBackup.ts";
import { OLD_MESSAGES, oldIdOf, REWRITER } from "#tests/helpers/older/oldMessages.ts";
import { sixthHolding } from "#tests/helpers/older/oldStore.ts";
import { keptIn, MAKING } from "#tests/helpers/sqlite/kept.ts";
import {
  backedUp,
  backUpAt,
  BY_VK7,
  finished,
  idsIn,
  LATER,
  migrated,
  olderHolding,
  stoppedAtSixth,
} from "./stoppedRun.ts";

/** Which backup a stopped `facts migrate` left, and what finishing it writes, by real files (slice-062, Design 6). */

describe("a facts migrate that stopped after its migrations, finished", () => {
  it("has every old row, the ones a migration dropped among them", async () => {
    // Arrange
    const { folder } = await backedUp(OLD_MESSAGES);
    await migrated(folder);
    const expected = await rewriteOld(OLD_MESSAGES, REWRITER);

    // Act
    const { ids } = await finished(folder, REWRITER);

    // Assert
    const held = await idsIn(folder);
    expect(ids).toStrictEqual(expected.ids);
    expect(held).toStrictEqual(expected.written.map(({ id }) => id).toSorted());
  });

  it("writes nothing twice where the rewrite was done, whoever finishes it", async () => {
    // Arrange
    const { folder, backup } = await backedUp(OLD_MESSAGES);
    await bringUpIn(folder, "sqlite", { by: REWRITER, rowsFrom: null }, MAKING);
    const before = await idsIn(folder);

    // Act
    const found = await stoppedBackupIn(folder, stoppedAtSixth(BY_VK7), keptIn);
    await finished(folder, BY_VK7);

    // Assert
    const after = await idsIn(folder);
    expect(found?.path).toBe(backup);
    expect(after).toStrictEqual(before);
  });
});

describe("which backup a stopped run left", () => {
  it("is passed over where a later run's has the new file, for the one that has the old", async () => {
    // Arrange
    const { folder, backup } = await backedUp(OLD_MESSAGES);
    await migrated(folder);
    await backUpAt(folder, LATER);

    // Act
    const found = await stoppedBackupIn(folder, stoppedAtSixth(REWRITER), keptIn);

    // Assert
    expect(found?.path).toBe(backup);
  });

  it("is none where its own SQLite file can't be read", async () => {
    // Arrange
    const { folder, backup } = await backedUp(OLD_MESSAGES);
    await migrated(folder);
    writeFileSync(sqliteIn(backup), "not a database");

    // Act
    const found = await stoppedBackupIn(folder, stoppedAtSixth(REWRITER), keptIn);

    // Assert
    expect(found).toBeNull();
  });

  it("is none where there's no backup, or an earlier run's alone, which hasn't all the file has", async () => {
    // Arrange
    const none = olderHolding(OLD_MESSAGES);
    await migrated(none);
    const { folder } = await backedUp(OLD_MESSAGES.slice(0, 1));
    sixthHolding(folder, OLD_MESSAGES.slice(1));
    await migrated(folder);

    // Act
    const found = await Promise.all(
      [none, folder].map((each) => stoppedBackupIn(each, stoppedAtSixth(REWRITER), keptIn)),
    );

    // Assert
    expect(found).toStrictEqual([null, null]);
  });
});

describe("what a stopped run has left to write", () => {
  it.each([
    { what: "are about no row", fields: { label: "migrated", aboutId: null } },
    { what: "are others' own", fields: { label: "accepted", aboutId: oldIdOf("A") } },
  ])("is all of it, where the file's labels $what", async ({ fields }) => {
    // Arrange
    const made = await rewriteOld(OLD_MESSAGES, REWRITER);
    const file = [{ type: "rowLabelled", id: oldIdOf("Z"), author: null, fields }];

    // Act
    const left = leftOf(made, file);

    // Assert
    expect(left).toStrictEqual({ gone: [], written: made.written });
  });
});
