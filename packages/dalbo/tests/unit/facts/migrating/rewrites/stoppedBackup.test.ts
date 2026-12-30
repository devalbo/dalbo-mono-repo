import { writeFileSync } from "node:fs";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { broughtUpIn } from "#tests/helpers/older/bringing/databaseUp.ts";
import { rewriteOld } from "#src/facts/migrating/rewrite.ts";
import { goneOf, leftOf, stoppedBackupIn } from "#src/facts/migrating/stoppedBackup.ts";
import { OLD_MESSAGES, REWRITER } from "#tests/helpers/older/oldMessages.ts";
import { lastRedrafted, sixthHolding } from "#tests/helpers/older/oldStore.ts";
import { keptIn, MAKING } from "#tests/helpers/sqlite/kept.ts";
import {
  backedUp,
  backUpAt,
  BY_VK7,
  finished,
  idsIn,
  isOtherLabel,
  LATER,
  migrated,
  olderHolding,
  stoppedAtSixth,
} from "./stoppedRun.ts";

/** Which backup a stopped `facts migrate` left, and what finishing it writes, by real files (slice-062, Design 6). */

describe("what a rewrite takes away", () => {
  it("is never a row that's written again under the id it had", async () => {
    // Arrange
    const { gone, written } = await rewriteOld(OLD_MESSAGES, REWRITER);
    const stays = written.slice(0, 1).map(({ id }) => id);
    const same = { gone: [...gone, ...stays], written };

    // Act
    const goes = goneOf(same, new Set(same.gone));

    // Assert
    expect(goes).toStrictEqual(gone);
  });
});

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

  it("has the new rows where each old one was in a table that a migration dropped", async () => {
    // Arrange
    const answers = OLD_MESSAGES.filter(({ type }) => type === "slikAnswers");
    const { folder } = await backedUp(answers);
    await migrated(folder);
    const expected = await rewriteOld(answers, REWRITER);

    // Act
    await finished(folder, REWRITER);

    // Assert
    const held = await idsIn(folder);
    expect(answers.length).toBeGreaterThan(0);
    expect(held).toStrictEqual(expected.written.map(({ id }) => id).toSorted());
  });

  it("writes nothing twice where the rewrite was done, whoever finishes it", async () => {
    // Arrange
    const { folder, backup } = await backedUp(OLD_MESSAGES);
    await broughtUpIn(folder, "sqlite", { by: REWRITER, rowsFrom: null }, MAKING);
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

  it("is the newest, where an earlier run that stopped as soon left one of the same version", async () => {
    // Arrange
    const { folder } = await backedUp(OLD_MESSAGES);
    const newest = await backUpAt(folder, LATER);
    await migrated(folder);

    // Act
    const found = await stoppedBackupIn(folder, stoppedAtSixth(REWRITER), keptIn);

    // Assert
    expect(found?.path).toBe(newest);
  });
});

describe("where no backup is a stopped run's", () => {
  it("is none where its last migration has the version's name, and another's SQL", async () => {
    // Arrange
    const { folder, backup } = await backedUp(OLD_MESSAGES);
    await migrated(folder);
    lastRedrafted(sqliteIn(backup));

    // Act
    const found = await stoppedBackupIn(folder, stoppedAtSixth(REWRITER), keptIn);

    // Assert
    expect(found).toBeNull();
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

describe("what a stopped run's rewrite has left to write", () => {
  it("is all of it at first, and nothing once the file has it", async () => {
    // Arrange
    const made = await rewriteOld(OLD_MESSAGES, REWRITER);
    const done = made.written.map(({ id, author, fact: { type, ...fields } }) => ({
      type,
      id,
      author,
      fields,
    }));

    // Act
    const [first, last] = [leftOf(made, OLD_MESSAGES), leftOf(made, done)];

    // Assert
    expect(first).toStrictEqual({ gone: made.gone, written: made.written });
    expect(last).toStrictEqual({ gone: [], written: [] });
  });

  it("is a label that isn't `migrated`, though the row it's about is written", async () => {
    // Arrange
    const made = await rewriteOld(OLD_MESSAGES, REWRITER);
    const labels = made.written.filter(isOtherLabel);
    const labelIds = new Set(labels.map(({ id }) => id));
    const file = made.written
      .filter(({ id }) => !labelIds.has(id))
      .map(({ id, author, fact: { type, ...fields } }) => ({ type, id, author, fields }));

    // Act
    const { written } = leftOf(made, file);

    // Assert
    expect(labels).toHaveLength(1);
    expect(written).toStrictEqual(labels);
  });
});
