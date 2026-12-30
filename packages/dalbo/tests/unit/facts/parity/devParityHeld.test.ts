import { describe, expect, it } from "vitest";
import { type DalboFacts, type FactStore, StoreWriteError } from "dalbo-facts";
import { idOf, readOnly, sliceAddedFact } from "dalbo-facts/shared-test";
import { failingCommitsIn } from "dalbo-store-sqlite/shared-test";
import { factsOver } from "#src/adapters/facts.ts";
import { parityOver } from "#src/adapters/opening/parity.ts";
import {
  copiedOver,
  freshStores,
  type FreshStores,
  sqliteAs,
} from "#tests/helpers/sets/parityStores.ts";
import { factsGiven } from "#shared-test/opening.ts";
import { AGENT_A, gapsOf, openAs } from "./opened.ts";

/** The parity store's write held open, one store refusing it (slice-003a1, V10). */

/** Facts copied as `dalbo facts copy` copies them, over the real stores in `stores.folder`. */
const copiedIn = (stores: FreshStores) => {
  const parity = parityOver(factsOver(factsGiven()));
  return copiedOver(stores.folder, parity);
};

type Store = FactStore<DalboFacts>;

type Written = Awaited<ReturnType<Store["write"]>>;

/** What refused a write; null where it was taken. */
const refusalOf = async (writing: Promise<Written | StoreWriteError | null>) => {
  try {
    await writing;
  } catch (error) {
    if (error instanceof StoreWriteError) return error;
    throw error;
  }
  return null;
};

describe("DevParityStore on the real stores: the write held open (slice-003a1, V10)", () => {
  it("keeps none in SQLite when Evolu refuses under the hold", async () => {
    // Arrange
    const stores = await freshStores();
    const as = await openAs(stores)(AGENT_A);
    await as[Symbol.asyncDispose]();
    const writable = await readOnly(stores.evoluFolder);
    const parity = await openAs(stores)(AGENT_A);

    // Act
    const refused = await refusalOf(parity.write([sliceAddedFact()]));

    // Assert
    expect(refused).toMatchObject({ store: "evolu", heldBy: [] });
    await parity[Symbol.asyncDispose]();
    await writable();
    const sqlite = sqliteAs(stores.sqliteFile, AGENT_A);
    await expect(sqlite.list("sliceAdded")).resolves.toStrictEqual([]);
    await sqlite[Symbol.asyncDispose]();
  });
});

describe("DevParityStore on the real stores: SQLite's COMMIT failing (slice-003a1, V10)", () => {
  it.each([
    ["outside exclusive, its own COMMIT", (store: Store) => store.write([sliceAddedFact()])],
    [
      "through exclusive, as every command writes",
      (store: Store) => store.exclusive(() => refusalOf(store.write([sliceAddedFact()]))),
    ],
  ])(
    "says Evolu holds what SQLite's failed COMMIT didn't keep, %s, and facts copy completes it",
    async (_how, writing) => {
      // Arrange
      const stores = await freshStores();
      const as = await openAs(stores)(AGENT_A);
      await as[Symbol.asyncDispose]();
      const lift = failingCommitsIn(stores.sqliteFile, "sliceAdded");
      const parity = await openAs(stores)(AGENT_A);

      // Act
      const refused = await refusalOf(writing(parity));

      // Assert
      expect(refused).toBeInstanceOf(StoreWriteError);
      expect(refused).toMatchObject({ store: "sqlite", heldBy: ["evolu"] });
      const gaps = await gapsOf(parity);
      expect(gaps).toStrictEqual([
        { type: "sliceAdded", id: idOf(sliceAddedFact(), AGENT_A), missingFrom: "sqlite" },
      ]);

      // Arrange
      await parity[Symbol.asyncDispose]();
      lift();

      // Act, Assert
      const copied = await copiedIn(stores);
      expect(copied.success).toBe(true);

      // Assert
      const whole = await openAs(stores)(AGENT_A);
      const rows = await whole.list("sliceAdded");
      expect(rows.map((row) => row.id)).toStrictEqual([idOf(sliceAddedFact(), AGENT_A)]);
      await whole[Symbol.asyncDispose]();
    },
  );
});
