import { type FactId, factTypeNameSchema, heldStoreSchema, type OldRow } from "dalbo-facts";
import { rawRowOf } from "dalbo-facts/shared-test";
import { cantTakeWhySchema, takesAnything } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { type Asked, eachGets, type Gets } from "#src/facts/migrating/workedOut/eachGets.ts";
import { foundIn, type ToHold, toHold } from "#src/facts/migrating/workedOut/toHold.ts";
import { OLD_MESSAGES, oldIdOf, REWRITER, VK7 } from "#tests/helpers/older/oldMessages.ts";

/** What each store gets of what they're all to hold, asked before any is changed (slice-062h, Design 3). */

const { sqlite: SQLITE, evolu: EVOLU } = heldStoreSchema.enum;
const { "its-author-isnt-here": AWAY } = cantTakeWhySchema.enum;
const RUNNER = REWRITER.runner;
const SLICE: OldRow = {
  type: "sliceAdded",
  id: oldIdOf("S"),
  author: VK7,
  fields: rawRowOf("sliceAdded"),
};
const NOBODYS: OldRow = { ...SLICE, id: oldIdOf("N"), author: null };

const sorted = (rows: readonly Pick<OldRow, "id">[]): readonly FactId[] =>
  rows.map(({ id }) => id).toSorted();
const idsOf = (each: Gets["left"]) => sorted(each.map(({ row }) => row));

/** What they're all to hold, where SQLite had `sqlites` and Evolu had `evolus`. */
const holding = (sqlites: readonly OldRow[], evolus: readonly OldRow[]): Promise<ToHold> =>
  toHold(
    foundIn([
      { store: SQLITE, rows: sqlites },
      { store: EVOLU, rows: evolus },
    ]),
    new Set([...sqlites, ...evolus].map(({ id }) => id)),
    REWRITER,
  );

/** A store with `own` that takes nothing written by `author`, who has no database here. */
const without = (author: OldRow["author"], own: readonly OldRow[]): Asked => ({
  runner: RUNNER,
  own,
  cantTake: (_runner, rows) =>
    Promise.resolve(
      rows
        .filter((row) => row.author === author)
        .map(({ id, author: whose, fact }) => ({
          row: { type: factTypeNameSchema.parse(fact.type), id, author: whose },
          why: AWAY,
        })),
    ),
});
const takingAll = (own: readonly OldRow[]): Asked => ({ runner: RUNNER, own, ...takesAnything });

describe("a store that takes anything", () => {
  it("gets each row it lacks, and is rid of each old one it has", async () => {
    // Arrange
    const hold = await holding([...OLD_MESSAGES, SLICE], []);

    // Act
    const gets = await eachGets(hold, takingAll([...OLD_MESSAGES, SLICE]));

    // Assert
    expect(sorted(gets.gone)).toStrictEqual(hold.gone.toSorted());
    expect(sorted(gets.rows)).toStrictEqual(sorted(hold.rows.filter(({ id }) => id !== SLICE.id)));
    expect([...gets.left, ...gets.stuck]).toStrictEqual([]);
  });

  it("isn't asked to be rid of what it never had", async () => {
    // Arrange
    const hold = await holding(OLD_MESSAGES, []);

    // Act
    const gets = await eachGets(hold, takingAll([]));

    // Assert
    expect(gets.gone).toStrictEqual([]);
    expect(sorted(gets.rows)).toStrictEqual(sorted(hold.rows));
  });

  it("gets nothing where it has it all", async () => {
    // Arrange
    const hold = await holding([SLICE], []);

    // Act
    const gets = await eachGets(hold, takingAll([SLICE]));

    // Assert
    expect(gets).toStrictEqual({ gone: [], rows: [], left: [], stuck: [] });
  });
});

describe("a row that a store can't take", () => {
  it("is left where the store lacks it, and the rest is given", async () => {
    // Arrange
    const hold = await holding([SLICE, ...OLD_MESSAGES], []);

    // Act
    const gets = await eachGets(hold, without(VK7, []));

    // Assert
    expect(gets.left).toContainEqual({ row: SLICE, why: "its-author-isnt-here" });
    expect(sorted([...gets.rows, ...gets.left.map(({ row }) => row)])).toStrictEqual(
      sorted(hold.rows),
    );
    expect(gets.stuck).toStrictEqual([]);
  });

  it("stops the run where the store holds it as an older dalbo wrote it", async () => {
    // Arrange
    const theirs = OLD_MESSAGES.filter(({ author }) => author === VK7);
    const hold = await holding(OLD_MESSAGES, theirs);

    // Act
    const gets = await eachGets(hold, without(VK7, theirs));

    // Assert
    const anew = [...hold.madeOf].filter(([, from]) => theirs.some(({ id }) => id === from));
    const signed = new Set(hold.rows.filter(({ author }) => author === VK7).map(({ id }) => id));
    expect(idsOf(gets.stuck)).toStrictEqual(
      anew
        .map(([id]) => id)
        .filter((id) => signed.has(id))
        .toSorted(),
    );
    expect(gets.stuck).not.toStrictEqual([]);
  });
});

describe("a row with no author", () => {
  it("is left by every store, and none is asked of it", async () => {
    // Arrange
    const hold = await holding([NOBODYS], []);

    // Act
    const gets = await eachGets(hold, takingAll([]));

    // Assert
    expect(gets).toStrictEqual({
      gone: [],
      rows: [],
      left: [{ row: NOBODYS, why: "has-no-author" }],
      stuck: [],
    });
  });
});
