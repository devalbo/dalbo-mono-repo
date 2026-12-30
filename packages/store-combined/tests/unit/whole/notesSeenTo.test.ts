import { type Agent, factTypeNameSchema, JSONL_FS } from "dalbo-facts";
import { idOf } from "dalbo-facts/shared-test";
import type { Note, NoteFound } from "dalbo-store-interface";
import { noteNameSchema, noteSchema } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { type Filling, filling, isAlwaysTheStores } from "#tests/helpers/filling.ts";
import { OTHER } from "#tests/helpers/notes.ts";
import { goingBy, NEXT, notedAs, rowBy, STOPPED } from "#tests/helpers/stopped.ts";
import { ME } from "#tests/helpers/together.ts";

/** The notes of stopped writes, once the stores are made whole (slice-062h, Design 2). */

/** A write of `by`'s that only the JSON store had, its note as `noted` makes it, then the stores made whole by me. */
const wholeAfter = async (by: Agent, noted: (note: Note) => Note): Promise<Filling> => {
  const row = { fact: STOPPED, author: by };
  const made = filling({ sqlite: [], evolu: [], [JSONL_FS]: [row] }, [], isAlwaysTheStores);
  made.notes.leave({ is: "note", note: noted(goingBy(by)) });
  await made.whole.madeWhole(ME);
  return made;
};
type Unreadable = Extract<NoteFound<Note>, { readonly is: "unreadable" }>;
const finished = (note: Note): Note => noteSchema.parse({ ...note, is: "finished" });
const asItWas = (note: Note): Note => note;

describe("a stopped write's note", () => {
  it("goes once every store has its rows", async () => {
    // Act
    const { notes } = await wholeAfter(ME, asItWas);

    // Assert
    expect(notes.found()).toStrictEqual([]);
  });

  it("says just what's lacking where a row is left for its author", async () => {
    // Act
    const { notes } = await wholeAfter(OTHER, asItWas);

    // Assert
    const lacking = [{ row: notedAs(rowBy(OTHER)), notIn: "evolu" }];
    expect(notes.found()).toStrictEqual([
      { is: "note", note: { ...goingBy(OTHER), is: "ended", lacking } },
    ]);
  });

  it("is let be where it's of a write every store has, for its author to be told", async () => {
    // Act
    const { notes } = await wholeAfter(ME, finished);

    // Assert
    expect(notes.found()).toStrictEqual([{ is: "note", note: finished(goingBy(ME)) }]);
  });

  it("is let be where it has a kind that's not known here", async () => {
    // Arrange
    const type = factTypeNameSchema.parse("laterDalbos");
    const later = (note: Note) =>
      noteSchema.parse({ ...note, rows: [...note.rows, { ...notedAs(rowBy(ME)), type }] });

    // Act
    const { notes } = await wholeAfter(ME, later);

    // Assert
    expect(notes.found()).toStrictEqual([{ is: "note", note: later(goingBy(ME)) }]);
  });
});

describe("a row left that's another write's", () => {
  it("isn't said of the note", async () => {
    // Arrange
    const theirs = { fact: NEXT, author: OTHER };
    const mine = { fact: STOPPED, author: ME };
    const made = filling({ evolu: [], [JSONL_FS]: [mine, theirs] }, [], isAlwaysTheStores);
    made.notes.leave({ is: "note", note: goingBy(ME) });

    // Act
    const { left } = await made.whole.madeWhole(ME);

    // Assert
    expect(left).toHaveLength(1);
    expect(made.notes.found()).toStrictEqual([]);
  });
});

describe("a note with a row that every store had from before", () => {
  it("says the other alone is lacking", async () => {
    // Arrange
    const before = { fact: STOPPED, author: OTHER };
    const stopped = { fact: NEXT, author: OTHER };
    const made = filling({ evolu: [before], [JSONL_FS]: [before, stopped] }, [], isAlwaysTheStores);
    const other = { ...notedAs(rowBy(OTHER)), id: idOf(NEXT, OTHER) };
    const note = goingBy(OTHER);
    made.notes.leave({ is: "note", note: { ...note, rows: [...note.rows, other] } });

    // Act
    await made.whole.madeWhole(ME);

    // Assert
    expect(made.notes.found()).toMatchObject([
      { note: { is: "ended", lacking: [{ row: { id: other.id }, notIn: "evolu" }] } },
    ]);
  });
});

describe("a note that can't be seen to", () => {
  it("is let be where it can't be read", async () => {
    // Arrange
    const made = filling({ sqlite: [], [JSONL_FS]: [] }, [], isAlwaysTheStores);
    const unreadable: Unreadable = {
      is: "unreadable",
      name: noteNameSchema.parse("20261229t161900-bad"),
    };
    made.notes.leave(unreadable);

    // Act
    await made.whole.madeWhole(ME);

    // Assert
    expect(made.notes.found()).toStrictEqual([unreadable]);
  });

  it("stops nothing where it can't be taken away: the stores are whole", async () => {
    // Arrange
    const made = filling({ sqlite: [], [JSONL_FS]: [] }, [], isAlwaysTheStores, {
      takingAway: () => Promise.reject(new Error("read-only")),
    });
    made.notes.leave({ is: "note", note: goingBy(ME) });

    // Act
    const { is } = await made.whole.madeWhole(ME);

    // Assert
    expect(is).toBe("several");
    expect(made.notes.found()).toHaveLength(1);
  });
});
