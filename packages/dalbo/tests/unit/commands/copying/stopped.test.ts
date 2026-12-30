import { shownWords } from "dalbo-brands";
import { factTypeNameSchema, JSONL_FS, filePathSchema } from "dalbo-facts";
import { idOf } from "dalbo-facts/shared-test";
import { LineUnreadableError } from "dalbo-store-interface";
import { JSON_ROOT, undoFailed } from "dalbo-store-json/shared-test";
import { describe, expect, it } from "vitest";
import { CopyStoppedError, type SoFar } from "dalbo-store-interface";
import { writingOfCopy } from "#src/commands/copying/stopped.ts";
import { stoppedRefusal } from "#src/commands/copying/stoppedRefusal.ts";
import { writingSchema } from "#src/recording/trouble/storeFault.contract.ts";
import { IN_JSON, ME } from "./lacking.ts";

/** Where a store refused, which nothing here asks. */
const noneAsked: Parameters<typeof stoppedRefusal>[2] = () => {
  throw new Error("no store is to be asked");
};

/** What a copy that stopped partway knows, and is refused with (slice-033d2, Design 2). */

const LOG = shownWords("store/agents/agents.log.jsonl");
const SLICE_ADDED = factTypeNameSchema.parse("sliceAdded");
const FULL = new Error("disk full");

/** One fact on its way to SQLite, which has it, and to the JSON store. */
const ROW = { type: SLICE_ADDED, id: idOf(IN_JSON, ME), author: ME };
const PARTWAY: SoFar = {
  copied: [
    { row: ROW, fact: IN_JSON, to: "sqlite" },
    { row: ROW, fact: IN_JSON, to: JSONL_FS },
  ],
  filled: ["sqlite"],
  apart: [],
};
const ONE_IN_SQLITE = writingSchema.parse({
  rows: [{ type: "sliceAdded", many: 1 }],
  stores: [
    { store: "sqlite", lacked: 1, has: "kept" },
    { store: JSONL_FS, lacked: 1, has: "not-kept" },
  ],
});

describe("facts copy, a log gone bad since it was read", () => {
  it("is refused as the log's, with what the stores before it had", () => {
    // Arrange
    const gone = new LineUnreadableError(
      { store: JSONL_FS, root: filePathSchema.parse(JSON_ROOT) },
      { log: LOG, line: 2 },
      shownWords("no line"),
    );
    const as = { me: ME, asMe: shownWords(""), now: () => 0 };

    // Act
    const refused = stoppedRefusal(new CopyStoppedError(JSONL_FS, gone, PARTWAY), as, noneAsked);

    // Assert
    // The log says where it was itself, so no store is asked.
    expect(refused.error.code).toBe("STORE_UNREADABLE");
    expect(refused.error.fault).toStrictEqual({
      stores: [JSONL_FS],
      problem: { is: "log-line", log: LOG, line: 2 },
      where: { is: "file", file: LOG },
      writing: ONE_IN_SQLITE,
    });
  });
});

describe("which stores have what was to be copied", () => {
  it("has nothing in a lost SQLite file still apart, where another store fails", () => {
    // Act
    const writing = writingOfCopy(
      new CopyStoppedError(JSONL_FS, FULL, { ...PARTWAY, apart: ["sqlite"] }),
    );

    // Assert
    expect(writing?.stores).toStrictEqual([
      { store: "sqlite", lacked: 1, has: "not-kept" },
      { store: JSONL_FS, lacked: 1, has: "not-kept" },
    ]);
  });

  it("can't be told of a JSON store whose undo failed too", () => {
    // Act
    const writing = writingOfCopy(new CopyStoppedError(JSONL_FS, undoFailed(FULL), PARTWAY));

    // Assert
    expect(writing?.stores).toStrictEqual([
      { store: "sqlite", lacked: 1, has: "kept" },
      { store: JSONL_FS, lacked: 1, has: "perhaps" },
    ]);
  });
});
