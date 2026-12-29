import { type ShownWords, shownWords } from "dalbo-brands";
import {
  agentSchema,
  filePathSchema,
  type HeldStore,
  JSONL_FS,
  StoreWriteError,
  ValueUnknown,
} from "dalbo-facts";
import { LineUnreadableError, type WriteFailed, writeFailedSchema } from "dalbo-store-interface";
import { JSON_ROOT, undoFailed } from "dalbo-store-json/shared-test";
import { describe, expect, it } from "vitest";
import { saidTogether } from "#shared-test/saidAs.ts";
import { writesToOf } from "#src/facts/parity/says.ts";

/** What the stores together say of themselves (slice-062e, Designs 1 and 2). */

type Has = WriteFailed["left"][number]["has"];
type After = WriteFailed["after"];
const ME = agentSchema.parse("cl-vk7");
const FULL = new Error("disk full");
const TRIO: readonly HeldStore[] = ["sqlite", "evolu", JSONL_FS];
const NONE: readonly Has[] = ["not-kept", "not-kept", "not-kept"];
const AGAIN: After = { is: "run-again" };
const LOG = shownWords("store/slices/slice-001/slice.log.jsonl");
const failed = (thrown: Error) => saidTogether(TRIO).writeFailed(thrown, ME);
const since = (words: ShownWords): After => ({ is: "copy-over", since: words });

/** What failed, which refused it, what each has, and what's to be done. */
const FAILS: readonly (readonly [
  ShownWords,
  Error,
  readonly HeldStore[],
  readonly Has[],
  After,
])[] = [
  [
    shownWords("Evolu, the JSON store's undone"),
    new StoreWriteError("evolu", FULL),
    ["evolu"],
    NONE,
    AGAIN,
  ],
  [
    shownWords("Evolu, and the JSON store's undo too"),
    new StoreWriteError("evolu", FULL, [JSONL_FS]),
    ["evolu"],
    ["not-kept", "not-kept", "perhaps"],
    since(
      shownWords(
        "the JSON store's undo failed too, so it may hold them after its next open: make the stores the same before running it again",
      ),
    ),
  ],
  [
    shownWords("SQLite's last step"),
    new StoreWriteError("sqlite", FULL, [JSONL_FS, "evolu"]),
    ["sqlite"],
    ["not-kept", "kept", "kept"],
    since(
      shownWords("jsonl-fs and evolu took them, so copying them to sqlite completes the write"),
    ),
  ],
  [
    shownWords("the JSON store's undo alone"),
    undoFailed(FULL),
    [JSONL_FS],
    ["not-kept", "not-kept", "perhaps"],
    { is: "look-first" },
  ],
  [shownWords("what no store said"), FULL, TRIO, NONE, AGAIN],
];

describe("a write through the stores together that failed", () => {
  it.each(FAILS)("is told, where what failed is %s", (_what, thrown, stores, has, after) => {
    // Act
    const said = failed(thrown);

    // Assert
    expect(said.stores.map(({ shown }) => shown)).toStrictEqual(stores);
    expect(said.left).toStrictEqual(TRIO.map((shown, at) => ({ store: { shown }, has: has[at] })));
    expect(said.after).toStrictEqual(after);
    expect(writeFailedSchema.safeParse(said).success).toBe(true);
  });

  it("is where the store that refused says it was", () => {
    // Arrange
    const bad = { log: LOG, line: 1 };
    const gone = new LineUnreadableError(filePathSchema.parse(JSON_ROOT), bad, shownWords("no"));

    // Act, Assert
    expect(failed(new StoreWriteError(JSONL_FS, gone)).where).toStrictEqual({
      is: "file",
      file: LOG,
    });
    expect(failed(new StoreWriteError("evolu", FULL)).where).toStrictEqual({
      is: "database",
      of: ME,
      making: false,
    });
  });

  it("is every store's, and nowhere, for a word off the repo's list", () => {
    // Arrange
    const unknown = new ValueUnknown("sliceState", "frob", "states", []);

    // Act
    const said = failed(unknown);

    // Assert
    expect(said).toMatchObject({ where: null, after: AGAIN });
    expect(said.stores).toHaveLength(TRIO.length);
  });
});

describe("how far a write goes", () => {
  it("is each store, pages kept where one of them keeps any, and what it lacks of the workspace's", () => {
    // Arrange
    const [alone, pair] = [saidTogether(["sqlite"]).writesTo, saidTogether(["evolu", JSONL_FS])];

    // Act, Assert
    expect(writesToOf(alone, TRIO)).toStrictEqual({
      stores: [{ shown: "sqlite" }],
      pages: false,
      lacks: [{ shown: "evolu" }, { shown: JSONL_FS }],
    });
    expect(writesToOf(pair.writesTo, ["evolu", JSONL_FS])).toStrictEqual({
      stores: [{ shown: "evolu" }, { shown: JSONL_FS }],
      pages: true,
      lacks: [],
    });
  });
});
