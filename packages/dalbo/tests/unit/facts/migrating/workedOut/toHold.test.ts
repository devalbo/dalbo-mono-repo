import { agentSchema, type FactId, heldStoreSchema, type OldRow } from "dalbo-facts";
import { rawRowOf } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import type { Rewriter } from "#src/facts/migrating/rewrite.ts";
import {
  foundIn,
  foundSince,
  lackedOf,
  type RowsOf,
  type ToHold,
  toHold,
} from "#src/facts/migrating/workedOut/toHold.ts";
import { ALBO1, OLD_MESSAGES, oldIdOf, REWRITER, VK7 } from "#tests/helpers/older/oldMessages.ts";

/** What every store is to hold, worked out once from the rows of them all (slice-062h, Design 3). */

const { sqlite: SQLITE, evolu: EVOLU } = heldStoreSchema.enum;
/** The old message of that letter. */
const old = (letter: "A" | "B" | "C" | "E"): OldRow => {
  const id = oldIdOf(letter);
  const row = OLD_MESSAGES.find((each) => each.id === id);
  if (row === undefined) throw new Error(`no old message ${letter}`);
  return row;
};
const FIRST = old("A");
const REPLACEMENT = old("B");
const SEEN = old("C");
const LABEL = old("E");
/** Somebody else, who runs it after. */
const ANOTHER: Rewriter = { ...REWRITER, runner: agentSchema.parse("cl-rp1") };
const SLICE: OldRow = {
  type: "sliceAdded",
  id: oldIdOf("S"),
  author: VK7,
  fields: rawRowOf("sliceAdded", {}),
};

const sorted = (rows: readonly Pick<OldRow, "id">[]): readonly FactId[] =>
  rows.map(({ id }) => id).toSorted();
const heldBy = (stores: readonly RowsOf[]) =>
  new Set(stores.flatMap(({ rows }) => rows.map(({ id }) => id)));
/** A first run over `stores`. */
const firstBy = (by: Rewriter, stores: readonly RowsOf[]): Promise<ToHold> =>
  toHold(foundIn(stores), heldBy(stores), by);
const firstOver = (stores: readonly RowsOf[]): Promise<ToHold> => firstBy(REWRITER, stores);
const migratedIn = ({ rows }: Pick<ToHold, "rows">) =>
  rows.filter(({ fields: { label } }) => label === "migrated");
/** Both stores with every old message. */
const BOTH: readonly RowsOf[] = [
  { store: SQLITE, rows: OLD_MESSAGES },
  { store: EVOLU, rows: OLD_MESSAGES },
];

describe("the rows found", () => {
  it("are each there once, with the stores that had them", () => {
    // Act
    const found = foundIn([
      { store: SQLITE, rows: [FIRST, SLICE] },
      { store: EVOLU, rows: [SLICE] },
    ]);

    // Assert
    expect(found).toStrictEqual([
      { row: FIRST, in: [SQLITE] },
      { row: SLICE, in: [SQLITE, EVOLU] },
    ]);
  });

  it("are as an older dalbo wrote them where one store's migration took a column out", () => {
    // Arrange
    const { replacesSlikId: _taken, ...fields } = FIRST.fields;

    // Act
    const found = foundIn([
      { store: SQLITE, rows: [{ ...FIRST, fields }] },
      { store: EVOLU, rows: [FIRST] },
    ]);

    // Assert
    expect(found).toStrictEqual([{ row: FIRST, in: [SQLITE, EVOLU] }]);
  });
});

describe("the rows of one store in two places", () => {
  it("are said to be its own once, where a stopped run left them and it has them still", () => {
    // Act
    const found = foundIn([
      { store: SQLITE, rows: [FIRST] },
      { store: SQLITE, rows: [FIRST, SLICE] },
    ]);

    // Assert
    expect(found).toStrictEqual([
      { row: FIRST, in: [SQLITE] },
      { row: SLICE, in: [SQLITE] },
    ]);
  });
});

describe("what the stores are to hold", () => {
  it("is every row, and nothing goes, where no row is old", async () => {
    // Act
    const all = await firstOver([{ store: SQLITE, rows: [SLICE] }]);

    // Assert
    expect(all).toStrictEqual({ gone: [], ids: new Map(), madeOf: new Map(), rows: [SLICE] });
  });

  it("has a row written anew though the message it names is in another store alone", async () => {
    // Act
    const all = await firstOver([
      { store: SQLITE, rows: [FIRST, REPLACEMENT] },
      { store: EVOLU, rows: [LABEL] },
    ]);

    // Assert
    expect(all.rows.find(({ id }) => id === all.ids.get(LABEL.id))).toMatchObject({
      fields: { aboutId: all.ids.get(REPLACEMENT.id) },
    });
    expect(all.gone.toSorted()).toStrictEqual(sorted([FIRST, REPLACEMENT, LABEL]));
    expect(sorted(all.rows)).not.toContain(LABEL.id);
  });

  it("labels none again that another's run did, in a store that's current already", async () => {
    // Arrange
    const theirs = await firstBy(ANOTHER, BOTH);

    // Act
    const all = await firstOver([
      { store: SQLITE, rows: theirs.rows },
      { store: EVOLU, rows: OLD_MESSAGES },
    ]);

    // Assert
    expect(sorted(all.rows)).toStrictEqual(sorted(theirs.rows));
    expect(migratedIn(all).every(({ author }) => author === ANOTHER.runner)).toBe(true);
  });
});

describe("a run that goes on from one that stopped", () => {
  it.each([
    ["none was", () => OLD_MESSAGES],
    ["one was", ({ rows }: ToHold) => rows],
  ])("comes to the same rows, where of the stores %s brought up", async (_case, sqliteHas) => {
    // Arrange
    const kept = foundIn(BOTH);
    const first = await firstOver(BOTH);
    const now: readonly RowsOf[] = [{ store: SQLITE, rows: sqliteHas(first) }, ...BOTH.slice(1)];

    // Act
    const found = await foundSince(kept, now, REWRITER);

    // Assert
    const again = await toHold(found, heldBy(now), REWRITER);
    expect(found).toStrictEqual(kept);
    expect(again).toStrictEqual(first);
  });

  it("takes in a row written to one store since, and has it found there", async () => {
    // Arrange
    const kept = foundIn(BOTH);
    const now: readonly RowsOf[] = [{ store: SQLITE, rows: [...OLD_MESSAGES, SLICE] }];

    // Act
    const found = await foundSince(kept, now, REWRITER);

    // Assert
    expect(found).toStrictEqual([...kept, { row: SLICE, in: [SQLITE] }]);
  });
});

describe("two who ran it, each on a store of their own", () => {
  it("keeps a label that a store was given, though another's is found since", async () => {
    // Arrange
    const first = await firstOver(BOTH);
    const theirs = await firstBy(ANOTHER, BOTH);
    const now: readonly RowsOf[] = [
      { store: SQLITE, rows: first.rows },
      { store: EVOLU, rows: theirs.rows },
    ];

    const found = await foundSince(foundIn(BOTH), now, REWRITER);

    // Act
    const all = await toHold(found, heldBy(now), REWRITER);

    // Assert
    expect(sorted(all.rows)).toStrictEqual([...heldBy(now)].toSorted());
  });
});

describe("what a store lacked", () => {
  it("is what others had, and not what comes of its own old rows, nor a new label", async () => {
    // Arrange
    const found = foundIn([
      { store: SQLITE, rows: [FIRST, REPLACEMENT, SLICE] },
      { store: EVOLU, rows: [REPLACEMENT, LABEL] },
    ]);
    const all = await toHold(found, new Set(), REWRITER);

    // Act
    const sqlite = lackedOf(SQLITE, found, all);
    const evolu = lackedOf(EVOLU, found, all);

    // Assert
    const newOf = ({ id }: OldRow) => all.ids.get(id);
    expect(sqlite.map(({ id }) => id)).toStrictEqual([newOf(LABEL)]);
    expect(new Set(evolu.map(({ id }) => id))).toStrictEqual(new Set([SLICE.id, newOf(FIRST)]));
  });

  it("isn't a label of a row that it had in its old form, in a store that's current", async () => {
    // Arrange
    const theirs = await firstBy(ANOTHER, BOTH);
    const found = foundIn([{ store: SQLITE, rows: theirs.rows }, ...BOTH.slice(1)]);
    const all = await toHold(found, new Set(), REWRITER);

    // Act
    const evolu = lackedOf(EVOLU, found, all);

    // Assert
    expect(evolu).toStrictEqual([]);
  });

  it("is a row by another author", () => {
    // Arrange
    const found = foundIn([
      { store: SQLITE, rows: [SEEN] },
      { store: EVOLU, rows: [] },
    ]);

    // Act
    const evolu = lackedOf(EVOLU, found, { rows: [SEEN], ids: new Map(), madeOf: new Map() });

    // Assert
    expect(evolu.map(({ author }) => author)).toStrictEqual([ALBO1]);
  });
});
