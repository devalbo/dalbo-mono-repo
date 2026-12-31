import { factTypeNameSchema, type HeldStore } from "dalbo-facts";
import { idOf, stateSetFact } from "dalbo-facts/shared-test";
import { noteSchema } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { ALL, goingBy, NEXT, notedAs, rowBy, stoppedBy, THIRD } from "#tests/helpers/stopped.ts";
import { ME, TRIO } from "#tests/helpers/together.ts";

/** A write that was stopped before any store had it, though one of its rows was somewhere from before: a run of the command's that was still waiting (slice-062g, Design 3). */

const EARLIER = { id: idOf(THIRD, ME), author: ME, fact: THIRD };
const { process, at } = goingBy(ME);
const NOTE = noteSchema.parse({
  ...goingBy(ME),
  rows: [notedAs(rowBy(ME)), notedAs(EARLIER)],
});

/** Its note there, the earlier row in each of `had`. */
const stoppedFirst = async (had: readonly HeldStore[]) => {
  const stopped = await stoppedBy(ME, [], ALL);
  await Promise.all(had.map((store) => stopped.alone[store].keep([EARLIER])));
  stopped.notes.leave({ is: "note", note: NOTE });
  return stopped;
};

describe("a write that no store had, one of its rows there from before", () => {
  it.each<readonly [readonly HeldStore[]]>([[["sqlite"]], [TRIO]])(
    "in %j, isn't told as finished, and its note goes",
    async (had) => {
      // Arrange
      const { parity, notes, holders } = await stoppedFirst(had);

      // Act
      await parity.write([NEXT]);

      // Assert
      expect(notes.met).toStrictEqual([]);
      expect(notes.settled).toStrictEqual([{ process, at, had: [] }]);
      expect(notes.found()).toStrictEqual([]);
      await expect(holders()).resolves.toStrictEqual([]);
    },
  );

  it("is finished where one store has the whole of it, and only that store had it", async () => {
    // Arrange
    const { parity, notes, alone, holders } = await stoppedFirst(["sqlite"]);
    await alone["jsonl-fs"].keep([rowBy(ME), EARLIER]);

    // Act
    await parity.write([NEXT]);

    // Assert
    expect(notes.met).toStrictEqual([{ is: "finished", note: NOTE }]);
    expect(notes.settled).toStrictEqual([{ process, at, had: ["jsonl-fs"] }]);
    await expect(holders()).resolves.toStrictEqual(TRIO);
  });
});

describe("a write that no store had, a row of another kind there from before", () => {
  it("isn't told as finished, though that kind is there whole", async () => {
    // Arrange
    const fact = stateSetFact({});
    const earlier = { id: idOf(fact, ME), author: ME, fact };
    const { id, author } = earlier;
    const type = factTypeNameSchema.parse(fact.type);
    const note = noteSchema.parse({ ...NOTE, rows: [notedAs(rowBy(ME)), { type, id, author }] });
    const { parity, notes, alone, holders } = await stoppedBy(ME, [], ALL);
    await Promise.all(TRIO.map((store) => alone[store].keep([earlier])));
    notes.leave({ is: "note", note });

    // Act
    await parity.write([NEXT]);

    // Assert
    expect(notes.settled).toStrictEqual([{ process, at, had: [] }]);
    await expect(holders()).resolves.toStrictEqual([]);
  });
});
