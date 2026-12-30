import { shownWords } from "dalbo-brands";
import { JSONL_FS } from "dalbo-facts";
import { CopyStoppedError, type SoFar, StoreUndoFailedError } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";

/** Stores being made whole, stopped at one: what it's said to have (slice-062h, Design 2). */

const FULL = new Error("disk full");
const SQLITE_FILLED: SoFar = { copied: [], filled: ["sqlite"], apart: [] };

describe("a copy that stopped at a store", () => {
  it("that hadn't what it lacked, says so, and whose refusal it is", () => {
    // Act
    const error = new CopyStoppedError(JSONL_FS, FULL, SQLITE_FILLED);

    // Assert
    expect(error).toMatchObject({ name: "CopyStoppedError", had: "not-kept" });
    expect(error.message).toBe("jsonl-fs didn't take them (disk full)");
    expect(error.refused).toMatchObject({ store: JSONL_FS, cause: FULL });
    expect(error.soFar).toBe(SQLITE_FILLED);
  });

  it("that had it, says it failed after", () => {
    // Act
    const error = new CopyStoppedError("sqlite", FULL, SQLITE_FILLED);

    // Assert
    expect(error.had).toBe("kept");
    expect(error.message).toBe("sqlite failed once it had them (disk full)");
  });

  it("that's filled where it was made, and not in its place yet, hasn't it", () => {
    // Act
    const { had } = new CopyStoppedError("sqlite", FULL, { ...SQLITE_FILLED, apart: ["sqlite"] });

    // Assert
    expect(had).toBe("not-kept");
  });

  it("that couldn't undo what it had begun, can't be told", () => {
    // Arrange
    const undo = new StoreUndoFailedError(JSONL_FS, shownWords("it may hold them"), {
      cause: FULL,
    });

    // Act
    const { had } = new CopyStoppedError(JSONL_FS, undo, SQLITE_FILLED);

    // Assert
    expect(had).toBe("perhaps");
  });
});
