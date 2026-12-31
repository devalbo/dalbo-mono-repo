import { type ShownWords, shownWords } from "dalbo-brands";
import { type FactId, type HeldStore, heldStoreSchema, type OldRow } from "dalbo-facts";
import { rawRowOf } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { fakeStore } from "#tests/helpers/fakeFolder/storeWords.ts";
import type { StoreToMigrate } from "#src/facts/layout/keeping.ts";
import type { Found } from "#src/facts/migrating/migrateKept.ts";
import { broughtInOrder } from "#src/facts/migrating/workedOut/broughtInOrder.ts";
import { migratePlan, type StorePlan } from "#src/facts/migrating/workedOut/migratePlan.ts";
import { OLD_MESSAGES, oldIdOf, REWRITER, VK7 } from "#tests/helpers/older/oldMessages.ts";

/** A run in its order, and stopped before each thing it does (slice-062h, Design 3). */

const STORES = heldStoreSchema.options;
const { sqlite: SQLITE, evolu: EVOLU, "jsonl-fs": LOGS } = heldStoreSchema.enum;
const SLICE: OldRow = {
  type: "sliceAdded",
  id: oldIdOf("S"),
  author: VK7,
  fields: rawRowOf("sliceAdded", {}),
};

type Rows = ReadonlyMap<FactId, OldRow>;
/** A folder: each store's rows, none for one that's lost; which are older; what a run kept; and what's been done. */
interface Folder {
  readonly rows: Map<HeldStore, Rows>;
  readonly older: Set<HeldStore>;
  readonly done: Set<ShownWords>;
  readonly kept: Set<readonly Found[]>;
}
const rowsOf = (rows: readonly OldRow[]): Rows => new Map(rows.map((row) => [row.id, row]));

/** SQLite current with a slice more, Evolu older, the JSON store lost and older. */
const folderOf = (): Folder => ({
  rows: new Map([
    [SQLITE, rowsOf([...OLD_MESSAGES, SLICE])],
    [EVOLU, rowsOf(OLD_MESSAGES)],
  ]),
  older: new Set([EVOLU, LOGS]),
  done: new Set(),
  kept: new Set(),
});

type Step = (what: Parameters<typeof shownWords>[0]) => Promise<void>;
/** Says each thing as it's done; the one after `lets` stops the run, and isn't done. */
const stepping =
  ({ done }: Folder, lets: Folder["done"]["size"]): Step =>
  (what) => {
    if (done.size === lets) return Promise.reject(new Error("stopped"));
    done.add(shownWords(what));
    return Promise.resolve();
  };

const storeIn = ({ rows }: Folder, store: HeldStore, step: Step): StoreToMigrate =>
  fakeStore(
    store,
    {
      isThere: () => rows.has(store),
      broughtUp: async () => {
        await step(`${store} brought up`);
        return [];
      },
      rewritten: async ({ gone, rows: given }) => {
        await step(`${store} given its rows`);
        const held = new Map(rows.get(store));
        for (const { id } of gone) held.delete(id);
        for (const { id, author, fact } of given) {
          const { type, ...fields } = fact;
          held.set(id, { type, id, author, fields });
        }
        rows.set(store, held);
        return [VK7];
      },
    },
    () => Promise.resolve([...(rows.get(store)?.values() ?? [])]),
  );

/** A run over the folder that does `lets` things and is stopped; what each store there was said to lack. */
const run = async (folder: Folder, lets: Folder["done"]["size"]) => {
  folder.done.clear();
  const { rows, older } = folder;
  const [kept = null] = folder.kept;
  const step = stepping(folder, lets);
  const stores = STORES.map((store) => storeIn(folder, store, step));
  const plan = await migratePlan({ stores, before: [], kept, by: REWRITER, runner: VK7 });
  if (plan.is !== "plan") throw new Error("no store differs over an author here");
  const brought = await broughtInOrder(
    plan,
    { runner: VK7, labelsBy: VK7, older: new Set(older) },
    {
      keep: async () => {
        await step("kept");
        folder.kept.clear();
        folder.kept.add(plan.found);
      },
      backUp: (store) => step(`${store} backed up`),
      fill: async () => {
        await step("the lost filled");
        for (const {
          of: { store },
        } of plan.lost)
          rows.set(store, new Map(rows.get(SQLITE)));
      },
      version: async (store) => {
        await step(`${store}'s version`);
        older.delete(store);
      },
      notes: () => step("the notes"),
      forget: async () => {
        await step("forgotten");
        folder.kept.clear();
      },
    },
  );
  return { brought, each: plan.each };
};
const lackedIn = (each: readonly StorePlan[], store: HeldStore) =>
  each.filter(({ of }) => of.store === store).flatMap(({ lacked }) => lacked.map(({ id }) => id));
const idsIn = ({ rows }: Folder) =>
  STORES.map((store) => [...(rows.get(store)?.keys() ?? [])].toSorted());

const ALL = 11;

describe("a run over a current store, an older one and a lost one", () => {
  it("does each in its order, the last version after all but what was kept", async () => {
    // Arrange
    const folder = folderOf();

    // Act
    const { brought } = await run(folder, ALL);

    // Assert
    expect([...folder.done]).toStrictEqual([
      "kept",
      "sqlite given its rows",
      "evolu backed up",
      "evolu brought up",
      "evolu given its rows",
      "evolu's version",
      "the lost filled",
      "the notes",
      "jsonl-fs's version",
      "forgotten",
    ]);
    expect([...brought]).toStrictEqual([
      [SQLITE, [VK7]],
      [EVOLU, [VK7]],
    ]);
  });

  it("asks nothing of a store that has it all, and writes no version where none is older", async () => {
    // Arrange
    const folder = folderOf();
    await run(folder, ALL);

    // Act
    await run(folder, ALL);

    // Assert
    expect([...folder.done]).toStrictEqual(["kept", "the notes", "forgotten"]);
  });
});

describe("a run over an older store that comes before a current one", () => {
  it("gives the current one its rows first", async () => {
    // Arrange
    const folder: Folder = { ...folderOf(), older: new Set([SQLITE]) };
    folder.rows.set(LOGS, rowsOf([...OLD_MESSAGES, SLICE]));

    // Act
    await run(folder, 20);

    // Assert
    expect([...folder.done].slice(1, 5)).toStrictEqual([
      "evolu given its rows",
      "jsonl-fs given its rows",
      "sqlite backed up",
      "sqlite brought up",
    ]);
  });
});

describe("a run with two stores lost, both of them older", () => {
  it("writes each one's version, the last after the notes", async () => {
    // Arrange
    const folder = folderOf();
    folder.rows.delete(EVOLU);

    // Act
    await run(folder, 20);

    // Assert
    expect([...folder.done].slice(-5)).toStrictEqual([
      "the lost filled",
      "evolu's version",
      "the notes",
      "jsonl-fs's version",
      "forgotten",
    ]);
  });
});

describe("a run that's stopped, and run again", () => {
  it.each([...Array.from({ length: 10 }).keys()])(
    "ends as one that wasn't, stopped once it had done %i things",
    async (lets) => {
      // Arrange
      const whole = folderOf();
      await run(whole, ALL);
      const folder = folderOf();

      // Act
      await expect(run(folder, lets)).rejects.toThrow("stopped");
      const { each } = await run(folder, ALL);

      // Assert
      expect(idsIn(folder)).toStrictEqual(idsIn(whole));
      expect(new Set(idsIn(folder).map((ids) => ids.join(" "))).size).toBe(1);
      expect([folder.older.size, folder.kept.size]).toStrictEqual([0, 0]);
      expect(lackedIn(each, EVOLU)).toStrictEqual([SLICE.id]);
    },
  );

  it.each([...Array.from({ length: 9 }).keys()])(
    "is older still to every other command, stopped once it had done %i things",
    async (lets) => {
      // Arrange
      const folder = folderOf();

      // Act
      await expect(run(folder, lets)).rejects.toThrow("stopped");

      // Assert
      expect(folder.older.has(LOGS)).toBe(true);
    },
  );
});
