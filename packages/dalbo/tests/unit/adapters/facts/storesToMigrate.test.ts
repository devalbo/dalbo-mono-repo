import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { heldStoreSchema, JSONL_FS, jsonRootSchema, type StoreFolder } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { storesToMigrate } from "#src/adapters/node/migrating/storesToMigrate.ts";
import type { StoreToMigrate } from "#src/facts/layout/keeping.ts";
import { OLD_MESSAGES } from "#tests/helpers/older/oldMessages.ts";
import { MAKING } from "#tests/helpers/sqlite/kept.ts";
import { sixthHolding } from "#tests/helpers/older/oldStore.ts";
import { freshFolder, realFacts } from "./given.ts";

/** Each store of a folder as `facts migrate` goes over it: real ones (slice-062h, Design 3). */

const HOLDS = heldStoreSchema.options;

/** `run` with the three stores of `folder`, under its lock, the JSON store's files in it. */
const over = <T>(
  folder: StoreFolder,
  run: (stores: readonly StoreToMigrate[]) => Promise<T>,
): Promise<T> => {
  const facts = realFacts();
  const jsonRoot = jsonRootSchema.parse(join(folder, "records"));
  return facts.holdingLock(folder, (hold) =>
    run(
      storesToMigrate(
        { folder, holds: HOLDS, jsonRoot },
        { ...MAKING, jsonAt: (root) => facts.jsonIn(folder, root, hold) },
      ),
    ),
  );
};
const named = (stores: readonly StoreToMigrate[], name: (typeof HOLDS)[number]) =>
  stores.filter(({ store }) => store === name);

describe("each store of a folder, as it's brought up", () => {
  it("is in the config's order, with who may copy a row into it, and says whether it's there", async () => {
    // Act
    const said = await over(freshFolder(), (stores) =>
      Promise.resolve(
        stores.map(({ store, copiedBy, keeping }) => [store, copiedBy, keeping.isThere()]),
      ),
    );

    // Assert
    expect(said).toStrictEqual([
      ["sqlite", "anybody", false],
      ["evolu", "its-author", false],
      [JSONL_FS, "anybody", false],
    ]);
  });

  it("gives an older dalbo's rows as they were written", async () => {
    // Arrange
    const folder = freshFolder();
    await mkdir(folder, { recursive: true });
    sixthHolding(folder, OLD_MESSAGES);

    // Act
    const rows = await over(folder, (stores) =>
      Promise.all(named(stores, "sqlite").map((store) => store.rowsFound())),
    );

    // Assert
    expect(rows.map((each) => each.map(({ id }) => id).toSorted())).toStrictEqual([
      OLD_MESSAGES.map(({ id }) => id).toSorted(),
    ]);
  });
});

describe("a store kept in logs, as it's brought up", () => {
  it("is only at a root that the config names, where it's kept in logs", () => {
    // Arrange
    const holds = { folder: freshFolder(), holds: HOLDS, jsonRoot: null };
    const by = { ...MAKING, jsonAt: () => expect.unreachable() };

    // Act, Assert
    expect(() => storesToMigrate(holds, by)).toThrow(/invalid/iu);
  });
});
