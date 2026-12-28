import { type ShownWords, shownWords } from "dalbo-brands";
import { factTypeNameSchema, type HeldStore, JSONL_FS, StoreWriteError } from "dalbo-facts";
import { JournalLeftError } from "dalbo-store-json";
import { describe, expect, it } from "vitest";
import { type HasIt, leftBy, writingOf } from "#src/commands/signed/writingOf.ts";

/** What came of a write that failed (slice-033d2, Design 2). */

type Has = ReturnType<HasIt>;
const FULL = new Error("disk full");
const TRIO: readonly HeldStore[] = ["sqlite", "evolu", JSONL_FS];

describe("what each store has of a write that failed", () => {
  it.each<readonly [ShownWords, Error, readonly Has[]]>([
    [
      shownWords("Evolu, the JSON store's undone"),
      new StoreWriteError("evolu", FULL),
      ["not-kept", "not-kept", "not-kept"],
    ],
    [
      shownWords("Evolu, and the JSON store's undo too"),
      new StoreWriteError("evolu", FULL, [JSONL_FS]),
      ["not-kept", "not-kept", "perhaps"],
    ],
    [
      shownWords("SQLite's last step"),
      new StoreWriteError("sqlite", FULL, [JSONL_FS, "evolu"]),
      ["not-kept", "kept", "kept"],
    ],
    [
      shownWords("the JSON store's undo alone"),
      new JournalLeftError(FULL),
      ["not-kept", "not-kept", "perhaps"],
    ],
    [shownWords("what no store said"), FULL, ["not-kept", "not-kept", "not-kept"]],
  ])("is told, where what failed is %s", (_what, thrown, has) => {
    // Arrange
    const left = leftBy(thrown);

    // Act, Assert
    expect(TRIO.map((store) => left(store))).toStrictEqual(has);
  });
});

describe("what was being written", () => {
  const ADDED = factTypeNameSchema.parse("sliceAdded");
  const RAN = factTypeNameSchema.parse("commandRan");
  it("is the rows by kind, and each store once, with how many it was to be given", () => {
    // Act
    const writing = writingOf([ADDED, RAN, ADDED], ["sqlite", "sqlite"], () => "kept");

    // Assert
    expect(writing).toStrictEqual({
      rows: [
        { type: "sliceAdded", many: 2 },
        { type: "commandRan", many: 1 },
      ],
      stores: [{ store: "sqlite", lacked: 2, has: "kept" }],
    });
  });

  it("is none where there's no row", () => {
    // Act, Assert
    expect(writingOf([], ["sqlite"], () => "kept")).toBeNull();
  });
});
