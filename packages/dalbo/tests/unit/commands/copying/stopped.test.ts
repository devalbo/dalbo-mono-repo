import { shownWords } from "dalbo-brands";
import {
  CommitFailed,
  factTypeNameSchema,
  type HeldStore,
  JSONL_FS,
  filePathSchema,
} from "dalbo-facts";
import { idOf } from "dalbo-facts/shared-test";
import { LineUnreadableError } from "dalbo-store-interface";
import { JSON_ROOT, undoFailed } from "dalbo-store-json/shared-test";
import { describe, expect, it } from "vitest";
import { CopyStoppedError, type SoFar, stoppingAt } from "#src/commands/copying/stopped.ts";
import { stoppedRefusal } from "#src/commands/copying/stoppedRefusal.ts";
import { writingSchema } from "#src/recording/trouble/storeFault.contract.ts";
import { IN_JSON, ME, reachedAt } from "./lacking.ts";

/** Where a store refused, which nothing here asks. */
const noneAsked: Parameters<typeof stoppedRefusal>[2] = () => {
  throw new Error("no store is to be asked");
};

/** What a copy that stopped partway knows, and is refused with (slice-033d2, Design 2). */

const LOG = shownWords("store/agents/agents.log.jsonl");
const SLICE_ADDED = factTypeNameSchema.parse("sliceAdded");
const FULL = new Error("disk full");

/** One fact on its way to SQLite, which has it, and to the JSON store. */
const HELD: SoFar["copied"][number]["held"] = {
  type: SLICE_ADDED,
  id: idOf(IN_JSON, ME),
  author: ME,
  fact: IN_JSON,
};
const PARTWAY: SoFar = {
  copied: [
    { held: HELD, to: "sqlite" },
    { held: HELD, to: JSONL_FS },
  ],
  filled: ["sqlite"],
  sqliteApart: false,
};
const ONE_IN_SQLITE = writingSchema.parse({
  rows: [{ type: "sliceAdded", many: 1 }],
  stores: [
    { store: "sqlite", lacked: 1, has: "kept" },
    { store: JSONL_FS, lacked: 1, has: "not-kept" },
  ],
});

/** What a copy throws where `thrown` is what stops it. */
const stoppedAt = async (store: HeldStore, thrown: Error, soFar: SoFar) => {
  try {
    await stoppingAt(store, reachedAt(soFar), () => Promise.reject(thrown));
  } catch (error) {
    if (error instanceof CopyStoppedError) return error;
    throw error;
  }
  // fails loudly: a test's own fault, which it was to throw
  throw new Error("nothing stopped it");
};

describe("facts copy, a log gone bad since it was read", () => {
  it("is refused as the log's, with what the stores before it had", async () => {
    // Arrange
    const gone = new LineUnreadableError(
      { store: JSONL_FS, root: filePathSchema.parse(JSON_ROOT) },
      { log: LOG, line: 2 },
      shownWords("no line"),
    );
    const { copied, filled } = PARTWAY;

    // Act
    const stopped = await stoppedAt(JSONL_FS, gone, { copied, filled, sqliteApart: false });

    // Assert
    // The log says where it was itself, so no store is asked.
    const refused = stoppedRefusal(stopped, { me: ME, asMe: shownWords("") }, noneAsked);
    expect(refused.error.code).toBe("STORE_UNREADABLE");
    expect(refused.error.fault).toStrictEqual({
      stores: [JSONL_FS],
      problem: { is: "log-line", log: LOG, line: 2 },
      where: { is: "file", file: LOG },
      writing: ONE_IN_SQLITE,
    });
  });
});

describe("facts copy, SQLite's COMMIT failing", () => {
  it("says once whose refusal it is, and what's under it", async () => {
    // Act
    const { message, writing } = await stoppedAt("sqlite", new CommitFailed(FULL), {
      ...PARTWAY,
      filled: [],
    });

    // Assert
    expect(message).toBe("sqlite didn't take them (disk full)");
    expect(writing?.stores[0]).toStrictEqual({ store: "sqlite", lacked: 1, has: "not-kept" });
  });
});

describe("a lost SQLite file being filled, apart", () => {
  it("has nothing till it's in its place, where another store fails", async () => {
    // Act
    const { writing } = await stoppedAt(JSONL_FS, FULL, { ...PARTWAY, sqliteApart: true });

    // Assert
    expect(writing?.stores).toStrictEqual([
      { store: "sqlite", lacked: 1, has: "not-kept" },
      { store: JSONL_FS, lacked: 1, has: "not-kept" },
    ]);
  });

  it("can't be told of a JSON store whose undo failed too", async () => {
    // Act
    const left = undoFailed(FULL);
    const { writing } = await stoppedAt(JSONL_FS, left, { ...PARTWAY, sqliteApart: false });

    // Assert
    expect(writing?.stores).toStrictEqual([
      { store: "sqlite", lacked: 1, has: "kept" },
      { store: JSONL_FS, lacked: 1, has: "perhaps" },
    ]);
  });
});
