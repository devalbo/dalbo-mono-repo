import { shownWords } from "dalbo-brands";
import { filePathSchema, JSONL_FS } from "dalbo-facts";
import { LineUnreadableError, lineAtSchema, StoreUndoFailedError } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";

/** The two errors a store kept in files throws, by names any store can have (slice-062c, Design 5). */

describe("a line of a log that's no fact", () => {
  it("says which log and line, why, and where the store keeps its files", () => {
    // Arrange
    const root = filePathSchema.parse("/records");
    const at = lineAtSchema.parse({ log: "store/days/2026-12-28.log.jsonl", line: 3 });

    // Act
    const error = new LineUnreadableError({ store: "jsonl-fs", root }, at, shownWords("not JSON"));

    // Assert
    expect(error).toMatchObject({ ...at, name: "LineUnreadableError", root, why: "not JSON" });
    expect(error.message).toBe("store/days/2026-12-28.log.jsonl, line 3: not JSON");
  });
});

describe("a store's write that failed, and its undo too", () => {
  it("says whose it is, in the store's words, and what stopped the write", () => {
    // Arrange
    const cause = new Error("disk full");

    // Act
    const error = new StoreUndoFailedError(JSONL_FS, shownWords("it may hold them"), { cause });

    // Assert
    expect(error).toMatchObject({ name: "StoreUndoFailedError", store: "jsonl-fs", cause });
    expect(error.message).toBe("it may hold them");
  });
});
