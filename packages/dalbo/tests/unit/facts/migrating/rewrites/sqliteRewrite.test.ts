import { keptIn } from "#tests/helpers/sqlite/kept.ts";
import { NODE_TIMING, factOf, scratchFolder } from "dalbo-facts/shared-test";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { checkedRowsIn } from "#src/facts/migrating/readOld.ts";
import { rewriteOld } from "#src/facts/migrating/rewrite.ts";
import { type OldRow, storeFolderSchema, TEN_SECONDS } from "dalbo-facts";
import { DALBO_SQLITE, makeSqliteStore, openSqliteStore } from "dalbo-store-sqlite";
import { OLD_MESSAGES, oldIdOf, REWRITER, VK7 } from "#tests/helpers/older/oldMessages.ts";
import { broughtUp, sixthHolding } from "#tests/helpers/older/oldStore.ts";

/**
 * SQLite's older dalbo's rows rewritten in place, at its bring-up (slice-012c, R8: devalbo, "In
 * place, behind backup"): read before its migrations run, then each old row deleted and the
 * rewritten kept, in one transaction; a rerun finding none.
 */

/** A store folder of a test's own, empty. */
const storeFolder = () => storeFolderSchema.parse(scratchFolder().folder);

/** The old messages' label, given a word that isn't one. */
const oddLabel = (): OldRow => {
  const label = OLD_MESSAGES.find(({ type }) => type === "rowLabelled");
  if (label === undefined) throw new Error("the old messages have a label");
  return { ...label, fields: { ...label.fields, label: "Not A Label" } };
};

describe("SQLite's older dalbo's rows rewritten in place (slice-012c, R8)", () => {
  it("reads every row as it was written, the older kinds too, before its migrations run", async () => {
    // Arrange
    const folder = storeFolder();
    sixthHolding(folder, OLD_MESSAGES);

    // Act
    const read = await checkedRowsIn(keptIn(folder));

    // Assert
    expect(read.map(({ type, id }) => `${type} ${id}`).toSorted()).toStrictEqual(
      OLD_MESSAGES.map(({ type, id }) => `${type} ${id}`).toSorted(),
    );
  });

  it("holds the rewrite's rows after, none of the old, the same ids as every store's rewrite", async () => {
    // Arrange
    const folder = storeFolder();
    sixthHolding(folder, OLD_MESSAGES);
    const expected = await rewriteOld(OLD_MESSAGES, REWRITER);

    // Act
    const up = await broughtUp(folder, "sqlite");

    // Assert
    expect(up).toStrictEqual({ authors: [], ids: expected.ids });
    const held = await checkedRowsIn(keptIn(folder));
    expect(held.map(({ id }) => id).toSorted()).toStrictEqual(
      expected.written.map(({ id }) => id).toSorted(),
    );
  });

  it("refuses a row it can't read as its kind, naming it, before anything is changed", async () => {
    // Arrange
    const folder = storeFolder();
    sixthHolding(folder, [oddLabel()]);

    // Act, Assert
    await expect(checkedRowsIn(keptIn(folder))).rejects.toThrow(
      new RegExp(`^rowLabelled ${oldIdOf("E")} can't be migrated: not a valid rowLabelled`, "u"),
    );
  });
});

describe("SQLite's rewrite, run again or refused (slice-012c, R8)", () => {
  it("finds nothing to rewrite at a rerun, its store current", async () => {
    // Arrange
    const folder = storeFolder();
    sixthHolding(folder, OLD_MESSAGES);
    await broughtUp(folder, "sqlite");

    // Act, Assert
    const outcome = await broughtUp(folder, "sqlite");
    expect(outcome.ids.size).toBe(0);
  });

  it("keeps the old rows when a rewritten one is refused: one transaction, all or none", async () => {
    // Arrange
    const file = sixthHolding(storeFolder(), []);
    makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
    const store = openSqliteStore(DALBO_SQLITE, file, VK7, TEN_SECONDS, NODE_TIMING);
    const message = factOf("slikWritten", {});
    await store.keep([{ id: oldIdOf("A"), author: VK7, fact: message }]);
    const db = new DatabaseSync(file);
    db.exec(`CREATE TRIGGER refusing BEFORE INSERT ON slik_relates_to
      BEGIN SELECT RAISE(ABORT, 'refused by the test'); END`);
    db.close();
    const relation = { id: oldIdOf("B"), author: VK7, fact: factOf("slikRelatesTo", {}) };

    // Act, Assert
    await expect(store.rewrite([oldIdOf("A")], [relation])).rejects.toThrow(/refused by the test/u);
    await expect(store.list("slikWritten")).resolves.toHaveLength(1);
    await store[Symbol.asyncDispose]();
  });
});
