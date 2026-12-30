import { shownWords } from "dalbo-brands";
import { type Agent, JSONL_FS, ValueUnknown } from "dalbo-facts";
import { type Note, noteNameSchema, type NoteFound, noteSchema } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { type NoteSteps, OTHER } from "#tests/helpers/notes.ts";
import {
  ALL,
  fails,
  goingBy,
  NEXT,
  NO_EVOLU,
  notedAs,
  PAIR,
  rowBy,
  type Stopped,
  stoppedBy,
} from "#tests/helpers/stopped.ts";
import { ME } from "#tests/helpers/together.ts";

/** Where a stopped write isn't finished: what's refused, what's let be, and a read (slice-062g, Design 3, 5, 6 and 7). */

const UNREADABLE: NoteFound<Note> = {
  is: "unreadable",
  name: noteNameSchema.parse("20261229t161900-bad"),
};

/** A word that's on none of the repo's states. */
const NO_STATE = new ValueUnknown({
  field: "sliceState",
  value: "nowhere",
  list: "states",
  known: [],
});

describe("a finishing that can't go on", () => {
  it("refuses the write after it, and leaves the note for the next to try", async () => {
    // Arrange
    const { parity, notes, alone } = await stoppedBy(ME, [JSONL_FS], {
      ...ALL,
      steps: { atEvolu: fails },
    });

    // Act, Assert
    await expect(parity.write([NEXT])).rejects.toMatchObject({
      message:
        "evolu didn't take them (as it finished unfinished/20261229t161900-left.json: disk full)",
      store: "evolu",
      heldBy: [],
      cause: { cause: new Error("disk full") },
    });
    await expect(alone[JSONL_FS].list("sliceAdded")).resolves.toHaveLength(1);
    expect(notes.found()).toStrictEqual([{ is: "note", note: goingBy(ME) }]);
    expect(notes.met).toStrictEqual([]);
  });

  it("is said as it is, where what was wrong is no store's", async () => {
    // Arrange
    const { parity } = await stoppedBy(ME, [JSONL_FS], {
      ...ALL,
      steps: { atEvolu: () => Promise.reject(NO_STATE) },
    });

    // Act, Assert
    await expect(parity.write([NEXT])).rejects.toBe(NO_STATE);
  });

  it.each<readonly [Agent, Partial<NoteSteps>]>([
    [ME, { takingAway: fails }],
    [OTHER, { lookingAt: fails }],
  ])("is no failure where only its note can't be changed, by %s", async (by, at) => {
    // Arrange
    const { parity, holders } = await stoppedBy(by, [JSONL_FS], { ...PAIR, at });

    // Act
    await parity.write([NEXT]);
    const now = await holders();

    // Assert
    expect(now).toStrictEqual(NO_EVOLU);
  });
});

describe("stores that have moved on since they were opened", () => {
  it.each<readonly [ReturnType<typeof shownWords>, (stopped: Stopped) => Promise<void>]>([
    [
      shownWords("a write"),
      async ({ parity }) => {
        await parity.write([NEXT]);
      },
    ],
    [shownWords("a body"), ({ parity }) => parity.exclusive(() => Promise.resolve())],
  ])("have nothing finished in them, by %s", async (_way, asked) => {
    // Arrange
    const stopped = await stoppedBy(ME, [JSONL_FS], { ...ALL, stillCurrent: fails });

    // Act, Assert
    await expect(asked(stopped)).rejects.toThrow("disk full");
    await expect(stopped.holders()).resolves.toStrictEqual([JSONL_FS]);
    expect(stopped.notes.found()).toHaveLength(1);
  });
});

describe("a note that finishes nothing", () => {
  it("is one that can't be read, and is let be", async () => {
    // Arrange
    const { parity, notes } = await stoppedBy(ME, [], ALL);
    notes.leave(UNREADABLE);

    // Act
    await parity.write([NEXT]);

    // Assert
    expect(notes.found()).toStrictEqual([UNREADABLE]);
  });

  it("is one with a kind this dalbo doesn't know", async () => {
    // Arrange
    const { parity, notes } = await stoppedBy(ME, [], ALL);
    const row = { ...notedAs(rowBy(ME)), type: "somethingLater" };
    const note = noteSchema.parse({ ...goingBy(ME), rows: [row] });
    notes.leave({ is: "note", note });

    // Act
    await parity.write([NEXT]);

    // Assert
    expect(notes.found()).toStrictEqual([{ is: "note", note }]);
  });

  it("is one whose row two stores hold as two authors'", async () => {
    // Arrange
    const { parity, notes, alone } = await stoppedBy(ME, [JSONL_FS], PAIR);
    await alone.sqlite.keep([{ ...rowBy(ME), author: OTHER }]);

    // Act
    await parity.write([NEXT]);

    // Assert
    expect(notes.found()).toStrictEqual([{ is: "note", note: goingBy(ME) }]);
    expect(notes.met).toStrictEqual([]);
  });
});
