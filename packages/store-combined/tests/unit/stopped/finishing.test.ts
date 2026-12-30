import { type HeldStore, JSONL_FS } from "dalbo-facts";
import { noteSchema } from "dalbo-store-interface";
import { describe, expect, it, vi } from "vitest";
import { OTHER } from "#tests/helpers/notes.ts";
import {
  ALL,
  fails,
  goingBy,
  NEXT,
  NO_EVOLU,
  notedAs,
  PAIR,
  rowBy,
  stoppedBy,
  THIRD,
} from "#tests/helpers/stopped.ts";
import { ME, TRIO } from "#tests/helpers/together.ts";

/** A write that was stopped between two stores, finished by the next that has the lock to write (slice-062g, Design 3). */

describe("my own write, stopped", () => {
  it.each<readonly [readonly HeldStore[]]>([
    [[JSONL_FS]],
    [[JSONL_FS, "evolu"]],
    [["evolu"]],
    [["sqlite"]],
  ])("once %j had it, is in every store after my next write, and told", async (had) => {
    // Arrange
    const { parity, notes, holders } = await stoppedBy(ME, had, ALL);

    // Act
    await parity.write([NEXT]);
    const now = await holders();
    const listed = await parity.list("sliceAdded");

    // Assert
    expect(now).toStrictEqual(TRIO);
    expect(listed).toHaveLength(2);
    expect(notes.met).toStrictEqual([{ is: "finished", note: goingBy(ME) }]);
    expect(notes.found()).toStrictEqual([]);
  });
});

describe("my own write, stopped between two stores that are all there are", () => {
  it.each<readonly [HeldStore, HeldStore]>([
    [JSONL_FS, "evolu"],
    ["evolu", "sqlite"],
  ])("once %s had it, is in %s too after my next write", async (first, second) => {
    // Arrange
    const over: readonly HeldStore[] = [first, second];
    const { parity, notes, holders } = await stoppedBy(ME, [first], { ...ALL, over });

    // Act
    await parity.write([NEXT]);

    // Assert
    await expect(holders()).resolves.toStrictEqual(over);
    expect(notes.found()).toStrictEqual([]);
  });
});

describe("my own write, stopped, as my next command's body begins", () => {
  it("is there before the body reads", async () => {
    // Arrange
    const { parity, notes, alone } = await stoppedBy(ME, [JSONL_FS], ALL);

    // Act
    const read = await parity.exclusive(() => alone.sqlite.list("sliceAdded"));

    // Assert
    expect(read).toHaveLength(1);
    expect(notes.met).toHaveLength(1);
  });

  it("is finished before SQLite opens for the body, so it isn't undone with it", async () => {
    // Arrange
    const atSqlite = vi.fn<() => Promise<void>>();
    const { parity, notes } = await stoppedBy(ME, [JSONL_FS], { ...ALL, steps: { atSqlite } });
    atSqlite.mockImplementation(() => {
      expect(notes.met).toHaveLength(1);
      return Promise.resolve();
    });

    // Act
    await parity.exclusive(() => Promise.resolve());

    // Assert
    expect(atSqlite).toHaveBeenCalledTimes(1);
  });

  it("stays finished though the command after it fails", async () => {
    // Arrange
    const { parity, notes, holders } = await stoppedBy(ME, [JSONL_FS], ALL);

    // Act, Assert
    await expect(parity.exclusive(fails)).rejects.toThrow("disk full");
    await expect(holders()).resolves.toStrictEqual(TRIO);
    expect(notes.found()).toStrictEqual([]);
  });
});

describe("the note of my own write", () => {
  it("is told, where every store had it and only its note was left", async () => {
    // Arrange
    const { parity, notes } = await stoppedBy(ME, TRIO, ALL);

    // Act
    await parity.write([NEXT]);

    // Assert
    expect(notes.met).toStrictEqual([{ is: "finished", note: goingBy(ME) }]);
    expect(notes.found()).toStrictEqual([]);
  });

  it("goes where no store had the write, which leaves nothing, and nothing's told", async () => {
    // Arrange
    const { parity, notes, holders } = await stoppedBy(ME, [], ALL);

    // Act
    await parity.write([NEXT]);
    const now = await holders();

    // Assert
    expect(now).toStrictEqual([]);
    expect([notes.met, notes.found()]).toStrictEqual([[], []]);
  });
});

describe("two writes at once after one was stopped", () => {
  it("finish it once", async () => {
    // Arrange
    const { parity, notes } = await stoppedBy(ME, [JSONL_FS], ALL);

    // Act
    await Promise.all([
      parity.exclusive(() => parity.write([NEXT])),
      parity.exclusive(() => parity.write([THIRD])),
    ]);
    const listed = await parity.list("sliceAdded");

    // Assert
    expect(listed).toHaveLength(3);
    expect(notes.met).toHaveLength(1);
  });
});

describe("somebody else's write, stopped", () => {
  it("is finished in the stores that take it from anybody, and its note kept for them", async () => {
    // Arrange
    const { parity, notes, holders } = await stoppedBy(OTHER, [JSONL_FS], PAIR);

    // Act
    await parity.write([NEXT]);
    const now = await holders();
    await parity.write([THIRD]);

    // Assert
    expect(now).toStrictEqual(NO_EVOLU);
    expect(notes.met).toStrictEqual([{ is: "finished", note: goingBy(OTHER) }]);
    expect(notes.found()).toStrictEqual([
      { is: "note", note: { ...goingBy(OTHER), is: "finished" } },
    ]);
  });

  it("isn't told to me where every store had it, and is left for them", async () => {
    // Arrange
    const { parity, notes } = await stoppedBy(OTHER, NO_EVOLU, PAIR);

    // Act
    await parity.write([NEXT]);

    // Assert
    expect(notes.met).toStrictEqual([]);
    expect(notes.found()).toMatchObject([{ note: { is: "finished" } }]);
  });

  it("waits for them where a store takes it from nobody else, and says what lacks it", async () => {
    // Arrange
    const { parity, notes, alone } = await stoppedBy(OTHER, [JSONL_FS], ALL);

    // Act
    await parity.write([NEXT]);
    const inSqlite = await alone.sqlite.list("sliceAdded");

    // Assert
    const lacking = [{ row: notedAs(rowBy(OTHER)), notIn: "evolu" }];
    const note = { ...goingBy(OTHER), is: "ended", lacking };
    expect(inSqlite).toHaveLength(2);
    expect(notes.met).toStrictEqual([{ is: "waits-for-its-author", note }]);
    expect(notes.found()).toStrictEqual([{ is: "note", note }]);
  });
});

describe("a write of mine that somebody else finished", () => {
  it("is told to me at my next, once", async () => {
    // Arrange
    const { parity, notes } = await stoppedBy(ME, TRIO, ALL);
    const note = noteSchema.parse({ ...goingBy(ME), is: "finished" });
    notes.leave({ is: "note", note });

    // Act
    await parity.write([NEXT]);
    await parity.write([THIRD]);

    // Assert
    expect(notes.met).toStrictEqual([{ is: "was-finished", note }]);
    expect(notes.found()).toStrictEqual([]);
  });
});
