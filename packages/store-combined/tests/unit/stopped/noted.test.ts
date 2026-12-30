import { type HeldStore, JSONL_FS } from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { describe, expect, it, vi } from "vitest";
import { type NotesInMemory, notesInMemory, type NoteSteps } from "#tests/helpers/notes.ts";
import { combining, ME, type Steps, togetherBy, TRIO } from "#tests/helpers/together.ts";

/** Each write noted before the first store has any of it, and its note gone once every store has it, or none (slice-062g, Design 1 and 4). */

const FACT = sliceAddedFact({});
const ROW = { id: idOf(FACT, ME), author: ME, fact: FACT };
const NOTED = { type: "sliceAdded", id: ROW.id, author: ME };
const FULL = new Error("disk full");
const fails = (): Promise<never> => Promise.reject(FULL);
const NO_SQLITE: readonly HeldStore[] = ["evolu", JSONL_FS];

/** Stores together that note their writes. */
const noted = (steps: Partial<Steps>, over: readonly HeldStore[], at: Partial<NoteSteps>) => {
  const notes = notesInMemory(at);
  return { notes, ...togetherBy(steps, over, { ...combining(), noting: notes.noting }) };
};

/** What was there to be seen at one step of a write. */
const seenAt = (notes: NotesInMemory) => ({
  begun: notes.begun.length,
  there: notes.found().length,
});

describe("a write's note", () => {
  it("is there before any store is asked, says each row and store, and is gone after", async () => {
    // Arrange
    const atSqlite = vi.fn<() => Promise<void>>().mockResolvedValue();
    const { notes, parity } = noted({ atSqlite }, TRIO, {});
    atSqlite.mockImplementation(() => {
      expect(seenAt(notes)).toStrictEqual({ begun: 1, there: 1 });
      return Promise.resolve();
    });

    // Act
    await parity.write([FACT]);

    // Assert
    expect(atSqlite).toHaveBeenCalledTimes(1);
    expect(notes.begun).toMatchObject([
      { is: "going", by: ME, rows: [NOTED], into: [JSONL_FS, "evolu", "sqlite"] },
    ]);
    expect(notes.found()).toStrictEqual([]);
  });

  it("says whose each row is, where they're kept for another", async () => {
    // Arrange
    const { notes, parity } = noted({}, TRIO, {});

    // Act
    await parity.keep([ROW]);

    // Assert
    expect(notes.begun).toMatchObject([{ rows: [NOTED] }]);
  });

  it("isn't made for a write of nothing", async () => {
    // Arrange
    const { notes, parity } = noted({}, TRIO, {});

    // Act
    await parity.write([]);

    // Assert
    expect(notes.begun).toStrictEqual([]);
  });
});

describe("a note that fails", () => {
  it("as it's made stops the write, no store asked", async () => {
    // Arrange
    const { parity, holding } = noted({}, TRIO, { beginning: fails });

    // Act, Assert
    await expect(parity.write([FACT])).rejects.toThrow("disk full");
    expect(holding()).toStrictEqual([]);
  });

  it("to be taken away is no failure of the write", async () => {
    // Arrange
    const { notes, parity, holding } = noted({}, TRIO, { takingAway: fails });

    // Act
    await parity.write([FACT]);

    // Assert
    expect(holding()).toStrictEqual(TRIO);
    expect(notes.found()).toHaveLength(1);
  });
});

describe("the note of a write that was refused", () => {
  it.each<readonly [Partial<Steps>]>([[{ atJson: fails }], [{ atEvolu: fails }]])(
    "is gone, since it was undone in every store",
    async (steps) => {
      // Arrange
      const { notes, parity, holding } = noted(steps, TRIO, {});

      // Act, Assert
      await expect(parity.write([FACT])).rejects.toThrow("disk full");
      expect(holding()).toStrictEqual([]);
      expect(seenAt(notes)).toStrictEqual({ begun: 1, there: 0 });
    },
  );

  it.each<readonly [Partial<Steps>, readonly HeldStore[]]>([
    [{ atEvolu: fails, undoing: fails }, [JSONL_FS]],
    [{ failingCommit: () => true }, ["evolu", JSONL_FS]],
  ])("stays, where a store has it all the same", async (steps, left) => {
    // Arrange
    const { notes, parity, holding } = noted(steps, TRIO, {});

    // Act, Assert
    await expect(parity.write([FACT])).rejects.toMatchObject({ name: "StoreWriteError" });
    expect(holding()).toStrictEqual(left);
    expect(notes.found()).toHaveLength(1);
  });
});

describe("the notes of what a command writes in its body", () => {
  it("are there till the body has ended, and SQLite has kept it", async () => {
    // Arrange
    const { notes, parity } = noted({}, TRIO, {});

    // Act
    const inside = await parity.exclusive(async () => {
      await parity.write([FACT]);
      return seenAt(notes);
    });

    // Assert
    expect(inside).toStrictEqual({ begun: 1, there: 1 });
    expect(notes.found()).toStrictEqual([]);
  });

  it("stay where the body fails after, since only SQLite undoes it", async () => {
    // Arrange
    const { notes, parity } = noted({}, TRIO, {});

    // Act, Assert
    await expect(
      parity.exclusive(async () => {
        await parity.write([FACT]);
        return fails();
      }),
    ).rejects.toThrow("disk full");
    expect(notes.found()).toHaveLength(1);
  });

  it("go at once with no SQLite, where nothing's undone with the body", async () => {
    // Arrange
    const { notes, parity } = noted({}, NO_SQLITE, {});

    // Act
    const inside = await parity.exclusive(async () => {
      await parity.write([FACT]);
      return seenAt(notes);
    });

    // Assert
    expect(inside).toStrictEqual({ begun: 1, there: 0 });
  });
});

describe("the note of the first of two writes in one body", () => {
  it("is of no stopped write to the second, so nothing's finished", async () => {
    // Arrange
    const { notes, parity } = noted({}, TRIO, {});

    // Act
    const inside = await parity.exclusive(async () => {
      await parity.write([FACT]);
      await parity.write([sliceAddedFact({ sliceName: "second" })]);
      return seenAt(notes);
    });

    // Assert
    expect(inside).toStrictEqual({ begun: 2, there: 2 });
    expect(notes.met).toStrictEqual([]);
    expect(notes.found()).toStrictEqual([]);
  });
});
