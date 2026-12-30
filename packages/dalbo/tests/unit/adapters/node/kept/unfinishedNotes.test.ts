import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type Agent, agentSchema, storeFolderSchema } from "dalbo-facts";
import { scratchFolder } from "dalbo-facts/shared-test";
import { type GoingNote, noteNameSchema, noteSchema } from "dalbo-store-interface";
import type { FileOps } from "dalbo-store-json";
import { describe, expect, it } from "vitest";
import { nodeFileOps } from "#src/adapters/node/fileOps.ts";
import { unfinishedNotes } from "#src/adapters/node/kept/unfinishedNotes.ts";

/** The notes of writes under way or stopped, as files in a store's folder (slice-062g, Design 1 and 2). */

const ME = agentSchema.parse("cl-vk7");
const ROW = { type: "sliceAdded", id: "14a-evJl0Kz9OiZcZLOoZg", author: ME };
const WRITE = {
  format: 1,
  command: "slice add",
  by: ME,
  at: "2026-12-29T16:19:00.000Z",
  process: 4242,
  dalbo: "6aed73c1394adde261e31c73e397e38067268b0b",
  rows: [ROW],
  into: ["jsonl-fs", "evolu", "sqlite"],
};
const [FIRST, SECOND, THIRD] = [
  noteNameSchema.parse("20261229t161900-3f9ab2c1"),
  noteNameSchema.parse("20261229t162000-0a9ab2c1"),
  noteNameSchema.parse("20261229t162100-0a9ab2c1"),
];
const goingAs = (name: typeof FIRST, by: Agent): GoingNote =>
  noteSchema.options[0].parse({ ...WRITE, is: "going", name, by });
const GOING = goingAs(FIRST, ME);
const ENDED = noteSchema.options[1].parse({
  ...WRITE,
  is: "ended",
  name: SECOND,
  lacking: [{ row: ROW, notIn: "evolu" }],
});
const FINISHED = noteSchema.options[2].parse({ ...WRITE, is: "finished", name: THIRD });

/** A store's folder and its notes, by `ops` where they're given. */
const inFolder = (ops: Partial<FileOps>) => {
  const { folder } = scratchFolder();
  const unfinished = join(folder, "unfinished");
  return {
    unfinished,
    notes: unfinishedNotes(storeFolderSchema.parse(folder), { ...nodeFileOps, ...ops }),
    /** A file put there by somebody else. */
    put: (name: Parameters<typeof join>[0], text: Parameters<typeof join>[0]) => {
      mkdirSync(unfinished, { recursive: true });
      writeFileSync(join(unfinished, name), text);
    },
  };
};

describe("the notes in a store's folder", () => {
  it("are none where no write was ever noted, and taking one away that isn't there is nothing", async () => {
    // Arrange
    const { notes } = inFolder({});

    // Act
    await notes.takeAway(FIRST);
    const all = await notes.all();
    const ended = await notes.ended();

    // Assert
    expect([all, ended]).toStrictEqual([[], []]);
  });

  it("are given oldest first, whichever was written first, till each is taken away", async () => {
    // Arrange
    const { notes, unfinished } = inFolder({});
    await notes.lookedAt(FINISHED);
    await notes.lookedAt(ENDED);
    await notes.begin(GOING);

    // Act
    const all = await notes.all();
    await notes.takeAway(FIRST);
    await notes.takeAway(THIRD);

    // Assert
    expect(all).toStrictEqual([GOING, ENDED, FINISHED].map((note) => ({ is: "note", note })));
    expect(readdirSync(unfinished)).toStrictEqual([`${SECOND}.json`]);
  });
});

describe("a note that was looked at under the lock", () => {
  it("is given to whoever has no lock only where it waits for its author", async () => {
    // Arrange
    const { notes } = inFolder({});
    await notes.begin(GOING);
    await notes.lookedAt(ENDED);
    await notes.lookedAt(FINISHED);

    // Act
    const ended = await notes.ended();

    // Assert
    expect(ended).toStrictEqual([{ is: "note", note: ENDED }]);
  });

  it("is in the place of the one it was", async () => {
    // Arrange
    const { notes } = inFolder({});
    const looked = { ...ENDED, name: FIRST };
    await notes.begin(GOING);

    // Act
    await notes.lookedAt(looked);
    const all = await notes.all();

    // Assert
    expect(all).toStrictEqual([{ is: "note", note: looked }]);
  });
});

describe("a file among the notes that isn't one", () => {
  it.each([
    ["cut short", '{"is":"going"'],
    ["of a form a later dalbo writes", JSON.stringify({ ...GOING, format: 2 })],
    ["another's, under this name", JSON.stringify({ ...GOING, name: SECOND })],
  ])("is named and not read, where it's %s, to whoever asks", async (_what, text) => {
    // Arrange
    const { notes, put } = inFolder({});
    put(`${FIRST}.json`, text);

    // Act
    const all = await notes.all();
    const ended = await notes.ended();

    // Assert
    const unreadable = [{ is: "unreadable", name: FIRST }];
    expect([all, ended]).toStrictEqual([unreadable, unreadable]);
  });

  it.each([".DS_Store", `${FIRST}.json.writing`, FIRST, "x.json"])(
    "is let be, where it isn't named as one: %s",
    async (name) => {
      // Arrange
      const { notes, put } = inFolder({});
      put(name, "somebody else's");

      // Act
      const all = await notes.all();

      // Assert
      expect(all).toStrictEqual([]);
    },
  );

  it("is none where it was taken away as they were read", async () => {
    // Arrange
    const { notes } = inFolder({ read: () => Promise.resolve(null) });
    await notes.begin(GOING);

    // Act
    const all = await notes.all();

    // Assert
    expect(all).toStrictEqual([]);
  });
});

describe("a write's note, as it's begun", () => {
  it("is synced, and the folder it's in, before it's said to be there", async () => {
    // Arrange
    const steps: Parameters<FileOps["sync"]>[0][] = [];
    const { notes, unfinished } = inFolder({
      sync: async (path) => {
        await nodeFileOps.sync(path);
        steps.push(path);
      },
    });

    // Act
    await notes.begin(GOING);

    // Assert
    expect(steps).toStrictEqual([join(unfinished, `${FIRST}.json`), unfinished]);
  });

  it("fails where it can't be synced, so no store is written after it", async () => {
    // Arrange
    const { notes } = inFolder({ sync: () => Promise.reject(new Error("the disk is full")) });

    // Act, Assert
    await expect(notes.begin(GOING)).rejects.toThrow("the disk is full");
  });
});

describe("a note half written by a command that was killed", () => {
  it("goes as the next note's begun, and somebody else's file stays", async () => {
    // Arrange
    const { notes, put, unfinished } = inFolder({});
    put(`${SECOND}.json.writing`, '{"format":1,');
    put("mine.json.writing", "{}");

    // Act
    await notes.begin(GOING);

    // Assert
    expect(readdirSync(unfinished).toSorted()).toStrictEqual([
      `${FIRST}.json`,
      "mine.json.writing",
    ]);
  });

  it("stays where it can't be taken away, and the next note's begun all the same", async () => {
    // Arrange
    const { notes, put, unfinished } = inFolder({
      remove: () => Promise.reject(new Error("not permitted")),
    });
    put(`${SECOND}.json.writing`, "");

    // Act
    await notes.begin(GOING);

    // Assert
    expect(readdirSync(unfinished)).toContain(`${FIRST}.json`);
  });
});
