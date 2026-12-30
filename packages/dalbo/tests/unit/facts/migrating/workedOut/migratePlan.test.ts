import { type Agent, heldStoreSchema, type HeldStore, type OldRow } from "dalbo-facts";
import { rawRowOf } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { fakeStore } from "#tests/helpers/fakeFolder/storeWords.ts";
import type { StoreToMigrate } from "#src/facts/layout/keeping.ts";
import {
  type MigratePlan,
  migratePlan,
  type PlannedFrom,
} from "#src/facts/migrating/workedOut/migratePlan.ts";
import { ALBO1, OLD_MESSAGES, oldIdOf, REWRITER, VK7 } from "#tests/helpers/older/oldMessages.ts";

/** What a run is to do, worked out from every store at once (slice-062h, Design 3). */

const { sqlite: SQLITE, evolu: EVOLU, "jsonl-fs": LOGS } = heldStoreSchema.enum;
const SLICE: OldRow = {
  type: "sliceAdded",
  id: oldIdOf("S"),
  author: VK7,
  fields: rawRowOf("sliceAdded", {}),
};
const LATER: OldRow = { ...SLICE, id: oldIdOf("L") };
const isLabels = (author: OldRow["author"]): boolean => author === REWRITER.runner;
const nobody = () => Promise.resolve([]);

/** A store that's there with `rows`; null, and its files are gone. */
const having = (store: HeldStore, rows: readonly OldRow[] | null): StoreToMigrate =>
  fakeStore(store, { isThere: () => rows !== null, broughtUp: nobody, rewritten: nobody }, () =>
    rows === null
      ? Promise.reject(new Error(`${store} isn't there to read`))
      : Promise.resolve(rows),
  );

/** A plan of a first run over `stores`, with `more` of what it goes by. */
const planned = async (
  stores: readonly StoreToMigrate[],
  more: Partial<PlannedFrom>,
): Promise<MigratePlan> => {
  const plan = await migratePlan({
    stores,
    before: [],
    kept: null,
    by: REWRITER,
    runner: VK7,
    ...more,
  });
  if (plan.is !== "plan") throw new Error("two stores have a row as two authors'");
  return plan;
};
const idsIn = (rows: readonly Pick<OldRow, "id">[]) => rows.map(({ id }) => id).toSorted();
/** What each store has once it's given what the plan says. */
const after = ({ each }: MigratePlan, had: ReadonlyMap<HeldStore, readonly OldRow[]>) =>
  each.map(({ of, gone, rows }) => {
    const goes = new Set(idsIn(gone));
    return idsIn([...(had.get(of.store) ?? []).filter(({ id }) => !goes.has(id)), ...rows]);
  });

describe("a run over stores that differ", () => {
  it("brings each to the same rows, and says which each lacked", async () => {
    // Arrange
    const had = new Map([
      [SQLITE, [...OLD_MESSAGES, SLICE]],
      [EVOLU, OLD_MESSAGES],
    ]);

    // Act
    const plan = await planned(
      [...had].map(([store, rows]) => having(store, rows)),
      {},
    );

    // Assert
    const all = idsIn(plan.hold.rows);
    expect(after(plan, had)).toStrictEqual([all, all]);
    expect(plan.each.map(({ of, lacked }) => [of.store, idsIn(lacked)])).toStrictEqual([
      [SQLITE, []],
      [EVOLU, [SLICE.id]],
    ]);
  });

  it("reads no store whose files are gone, and says which that is", async () => {
    // Act
    const plan = await planned([having(SQLITE, [SLICE]), having(EVOLU, null)], {});

    // Assert
    expect(plan.lost.map(({ of }) => of.store)).toStrictEqual([EVOLU]);
    expect(plan.each.map(({ of }) => of.store)).toStrictEqual([SQLITE]);
  });
});

describe("a run that goes on from one that stopped", () => {
  it("brings back a row that an older dalbo's run left, and the store has no more", async () => {
    // Act
    const plan = await planned([having(SQLITE, []), having(EVOLU, [])], {
      before: [{ store: SQLITE, rows: [SLICE] }],
    });

    // Assert
    expect(plan.each.map(({ rows }) => idsIn(rows))).toStrictEqual([[SLICE.id], [SLICE.id]]);
    expect(plan.each.map(({ lacked }) => idsIn(lacked))).toStrictEqual([[], [SLICE.id]]);
  });

  it("goes by what was kept, with a row written to one store since", async () => {
    // Arrange
    const kept = [{ row: SLICE, in: [SQLITE] }];

    // Act
    const plan = await planned([having(SQLITE, [SLICE, LATER]), having(EVOLU, [SLICE])], { kept });

    // Assert
    expect(plan.found).toStrictEqual([...kept, { row: LATER, in: [SQLITE] }]);
    expect(plan.each.map(({ rows }) => idsIn(rows))).toStrictEqual([[], [LATER.id]]);
    expect(plan.each.map(({ lacked }) => idsIn(lacked))).toStrictEqual([[], idsIn([SLICE, LATER])]);
  });
});

describe("what a store can't take", () => {
  it("is asked as whose the labels are for those, and as who runs it now for the rest", async () => {
    // Arrange
    const asked = new Map<Agent, readonly OldRow["author"][]>();
    const asks = (store: StoreToMigrate): StoreToMigrate => ({
      ...store,
      keeping: {
        ...store.keeping,
        cantTake: (as, rows) => {
          asked.set(
            as,
            rows.map(({ author }) => author),
          );
          return nobody();
        },
      },
    });
    const stores = [having(SQLITE, OLD_MESSAGES), having(LOGS, [])];

    // Act
    const { hold } = await planned(
      stores.map((store) => asks(store)),
      { runner: ALBO1 },
    );

    // Assert
    const authors = hold.rows.map(({ author }) => author);
    expect([...asked]).toStrictEqual([
      [ALBO1, authors.filter((author) => !isLabels(author))],
      [REWRITER.runner, authors.filter((author) => isLabels(author))],
    ]);
    expect(authors.some((author) => isLabels(author))).toBe(true);
  });
});

describe("what a store that's made again can't take", () => {
  it("is asked as who runs it now alone, who alone fills it", async () => {
    // Arrange
    const asked = new Set<Agent>();
    const lost = having(LOGS, null);
    const cantTake: typeof lost.keeping.cantTake = (as) => {
      asked.add(as);
      return nobody();
    };
    const stores = [
      having(SQLITE, OLD_MESSAGES),
      { ...lost, keeping: { ...lost.keeping, cantTake } },
    ];

    // Act
    await planned(stores, { runner: ALBO1 });

    // Assert
    expect([...asked]).toStrictEqual([ALBO1]);
  });

  it("is said as it is of one that's there", async () => {
    // Arrange
    const nobodys = { ...SLICE, author: null };

    // Act
    const plan = await planned([having(SQLITE, [nobodys]), having(EVOLU, null)], {});

    // Assert
    expect(plan.lost.map(({ left }) => left)).toStrictEqual([
      [{ row: nobodys, why: "has-no-author" }],
    ]);
  });
});

describe("a row that two stores have", () => {
  it("as two authors' is said with whose it is in each, and nothing's worked out", async () => {
    // Arrange
    const theirs = { ...SLICE, author: ALBO1 };
    const stores = [having(SQLITE, [SLICE, LATER]), having(EVOLU, [theirs, LATER])];

    // Act
    const plan = await migratePlan({ stores, before: [], kept: null, by: REWRITER, runner: VK7 });

    // Assert
    expect(plan).toStrictEqual({
      is: "two-authors",
      rows: [
        {
          row: SLICE,
          whose: [
            { store: SQLITE, author: VK7 },
            { store: EVOLU, author: ALBO1 },
          ],
        },
      ],
    });
  });

  it("is left by one that can't take it, and isn't said to be filled there", async () => {
    // Arrange
    const evolu = having(EVOLU, []);
    const nobodys = { ...SLICE, author: null };

    // Act
    const plan = await planned([having(SQLITE, [nobodys]), evolu], {});

    // Assert
    expect(plan.each.map(({ left, lacked }) => [left.length, lacked.length])).toStrictEqual([
      [0, 0],
      [1, 0],
    ]);
  });
});
