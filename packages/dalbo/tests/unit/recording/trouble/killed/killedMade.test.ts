import { reportSchema } from "#src/recording/trouble/trouble.contract.ts";
import type { NoteFound } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import {
  type AllLeft,
  earliestOf,
  killedMade,
  wasWriting,
} from "#src/recording/trouble/killed/killedMade.ts";
import { DALBO, GOING, HOLDER, KILLED, goingWith, holderWith } from "./left.ts";

/** What a killed command's report is made of (slice-062g, Design 10). */

const { found } = KILLED;
const FOLDER: AllLeft = { first: { lock: "folder", holder: HOLDER }, others: [] };
const TWO: AllLeft = {
  first: { lock: "pages", holder: holderWith({ since: "2026-12-29T16:19:00.300Z" }) },
  others: [
    { lock: "folder", holder: HOLDER },
    { lock: "sqlite", holder: holderWith({ since: "2026-12-29T16:19:00.200Z" }) },
  ],
};
const noted = (
  ...notes: readonly ReturnType<typeof goingWith>[]
): readonly NoteFound<ReturnType<typeof goingWith>>[] =>
  notes.map((note) => ({ is: "note", note }));

describe("a killed command's report", () => {
  it("has each lock it left, and who found it, in words too", () => {
    // Act
    const report = killedMade({ left: TWO, writing: null, found });

    // Assert
    expect(report).toStrictEqual({
      is: "killed",
      process: 4242,
      clanker: "cl-a",
      command: "slice add",
      locks: [
        { lock: "pages", since: "2026-12-29T16:19:00.300Z" },
        { lock: "folder", since: "2026-12-29T16:19:00.000Z" },
        { lock: "sqlite", since: "2026-12-29T16:19:00.200Z" },
      ],
      writing: null,
      found,
      inWords:
        "cl-a's `slice add` ended with the pages lock and the folder lock and the sqlite lock. Found by a dalbo run by nobody named, its `poll`",
    });
    expect(earliestOf(TWO)).toBe("2026-12-29T16:19:00.000Z");
  });

  it("says what it was writing, by kind and how many", () => {
    // Act
    const writing = wasWriting(noted(GOING), FOLDER);
    const { inWords } = killedMade({ left: FOLDER, writing, found });

    // Assert
    expect(writing).toStrictEqual({
      at: "2026-12-29T16:19:00.100Z",
      dalbo: DALBO,
      rows: [
        { type: "sliceAdded", many: 1 },
        { type: "commandRan", many: 2 },
      ],
      into: ["jsonl-fs", "sqlite"],
      settled: null,
    });
    expect(inWords).toBe(
      "cl-a's `slice add` ended with the folder lock, while it was writing 1 sliceAdded, 2 commandRan. Found by a dalbo run by nobody named, its `poll`",
    );
  });
});

const FINISHED: Pick<ReturnType<typeof goingWith>, "is"> = { is: "finished" };

describe("a killed command's report, to an older dalbo", () => {
  it("is no report it can read, so its `usage --trouble` counts it as not read", () => {
    // Act
    const { success } = reportSchema.safeParse(KILLED);

    // Assert
    expect(success).toBe(false);
  });
});

describe("what a killed command was writing", () => {
  it("is the last of its writes under the lock", () => {
    // Arrange
    const later = goingWith({ at: "2026-12-29T16:19:00.900Z" });

    // Act, Assert
    expect(wasWriting(noted(GOING, later), FOLDER)).toMatchObject({ at: later.at });
  });

  it.each([
    ["of another process", { process: 71 }],
    ["from before it had the lock, refused and said so", { at: "2026-12-29T16:18:59.999Z" }],
    ["finished by somebody already", FINISHED],
  ])("isn't a note %s", (_which, over) => {
    // Act, Assert
    expect(wasWriting(noted(goingWith(over)), FOLDER)).toBeNull();
  });

  it("is none where the note can't be read, or there's none", () => {
    // Arrange
    const { name } = GOING;

    // Act, Assert
    expect(wasWriting([{ is: "unreadable", name }], FOLDER)).toBeNull();
    expect(wasWriting([], FOLDER)).toBeNull();
  });
});
