import {
  type DalboFacts,
  type FactType,
  factTypeNameSchema,
  JSONL_FS,
  type KeptOf,
} from "dalbo-facts";
import { idOf, stateSetFact } from "dalbo-facts/shared-test";
import { type Note, type NotedRow, noteSchema } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { begunAs, notesInMemory } from "#tests/helpers/notes.ts";
import { NEXT, NO_EVOLU, STOPPED, THIRD } from "#tests/helpers/stopped.ts";
import { combining, ME, togetherBy } from "#tests/helpers/together.ts";

/** A stopped write's note explains its own rows, and no other that's lacked beside them (slice-062g, Design 6). */

type Fact = KeptOf<DalboFacts>["fact"];
type Place = Parameters<typeof begunAs>[0];
/** A note that isn't told of yet as finished. */
type Stopped = Exclude<Note["is"], "finished">;

const notedAsA = (type: FactType<DalboFacts>, fact: Fact): NotedRow => ({
  type: factTypeNameSchema.parse(type),
  id: idOf(fact, ME),
  author: ME,
});
const noted = (fact: Fact): NotedRow => notedAsA(fact.type, fact);

/** A write of `rows`, stopped once the JSON store had it: still as it began, or looked at and SQLite found to lack them all. */
const noteOf = (is: Stopped, place: Place, rows: readonly NotedRow[]): Note => {
  const head = { ...begunAs(place), by: ME, rows, into: NO_EVOLU };
  const lacking = rows.map((row) => ({ row, notIn: "sqlite" }));
  return noteSchema.parse({ ...head, is, ...(is === "ended" ? { lacking } : {}) });
};

/** SQLite and the JSON store, `facts` in the JSON store alone, and the notes there are. */
const lackedBySqlite = async (facts: readonly Fact[], found: readonly Note[]) => {
  const notes = notesInMemory({});
  const { alone, parity } = togetherBy({}, NO_EVOLU, { ...combining(), noting: notes.noting });
  await alone[JSONL_FS].write(facts);
  for (const note of found) notes.leave({ is: "note", note });
  return { alone, parity, notes };
};

const EITHER: readonly Stopped[] = ["going", "ended"];

describe.each(EITHER)("a note that's %s", (is) => {
  it("explains each of its rows", async () => {
    // Arrange
    const facts = [STOPPED, NEXT];
    const { parity } = await lackedBySqlite(facts, [
      noteOf(
        is,
        "both",
        facts.map((fact) => noted(fact)),
      ),
    ]);

    // Act
    const listed = await parity.list("sliceAdded");

    // Assert
    expect(listed).toHaveLength(2);
  });

  it("explains no other row, though the same store lacks it", async () => {
    // Arrange
    const note = noteOf(is, "one", [noted(STOPPED)]);
    const { parity } = await lackedBySqlite([STOPPED, NEXT], [note]);

    // Act
    const listed = parity.list("sliceAdded");

    // Assert
    await expect(listed).rejects.toMatchObject({
      name: "StoreParityError",
      gaps: [{ id: idOf(NEXT, ME) }],
    });
  });

  it("explains no row that it has as another kind", async () => {
    // Arrange
    const note = noteOf(is, "kind", [notedAsA("sliceStateSet", STOPPED)]);
    const { parity } = await lackedBySqlite([STOPPED], [note]);

    // Act
    const listed = parity.list("sliceAdded");

    // Assert
    await expect(listed).rejects.toMatchObject({ gaps: [{ id: idOf(STOPPED, ME) }] });
  });
});

describe("several stopped writes", () => {
  it("are each told of where a row of theirs is met, and no other is", async () => {
    // Arrange
    const [first, second] = [STOPPED, NEXT].map((fact, at) => noteOf("ended", at, [noted(fact)]));
    const unmet = noteOf("ended", "unmet", [noted(THIRD)]);
    const there = [first, second, unmet].filter((note) => note !== undefined);
    const { parity, notes } = await lackedBySqlite([STOPPED, NEXT], there);

    // Act
    const listed = await parity.list("sliceAdded");

    // Assert
    expect(listed).toHaveLength(2);
    expect(notes.met.map(({ note }) => note)).toStrictEqual([first, second]);
  });
});

describe("a stopped write of two kinds", () => {
  it("is finished, every row of each", async () => {
    // Arrange
    const facts = [STOPPED, stateSetFact({})];
    const { parity, notes } = await lackedBySqlite(facts, [
      noteOf(
        "going",
        "two",
        facts.map((fact) => noted(fact)),
      ),
    ]);

    // Act
    await parity.write([NEXT]);
    const slices = await parity.list("sliceAdded");
    const states = await parity.list("sliceStateSet");

    // Assert
    expect([slices.length, states.length]).toStrictEqual([2, 1]);
    expect(notes.met).toMatchObject([{ is: "finished" }]);
    expect(notes.found()).toStrictEqual([]);
  });

  it("is let be where one of them is a kind this dalbo doesn't know", async () => {
    // Arrange
    const later = { ...noted(STOPPED), type: factTypeNameSchema.parse("somethingLater") };
    const note = noteOf("going", "later", [noted(STOPPED), later]);
    const { alone, parity, notes } = await lackedBySqlite([STOPPED], [note]);

    // Act
    await parity.write([NEXT]);

    // Assert
    expect(notes.found()).toStrictEqual([{ is: "note", note }]);
    await expect(alone.sqlite.list("sliceAdded")).resolves.toMatchObject([
      { sliceId: NEXT.sliceId },
    ]);
  });
});
