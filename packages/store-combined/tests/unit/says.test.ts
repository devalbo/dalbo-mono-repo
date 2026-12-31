import { type ShownWords, shownWords } from "dalbo-brands";
import { agentSchema, type HeldStore, JSONL_FS, StoreWriteError, ValueUnknown } from "dalbo-facts";
import {
  saysOfOne,
  StoreUndoFailedError,
  type Where,
  type WriteFailed,
  writeFailedSchema,
} from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { saysTogether } from "dalbo-store-combined";

/** What the stores together say of themselves (slice-062e, Designs 1 and 2). */

type Has = WriteFailed["left"][number]["has"];
type After = WriteFailed["after"];
const ME = agentSchema.parse("cl-vk7");
const FULL = new Error("disk full");
const TRIO: readonly HeldStore[] = ["sqlite", "evolu", JSONL_FS];
const NONE: readonly Has[] = ["not-kept", "not-kept", "not-kept"];
const AGAIN: After = { is: "run-again" };
/** Where each says it failed, made up so that one is told from another. */
const WHERE: Readonly<Record<HeldStore, Where>> = {
  sqlite: { is: "database", of: null, making: false },
  evolu: { is: "database", of: ME, making: false },
  [JSONL_FS]: { is: "secret", of: ME },
};
const saidTogether = (stores: readonly HeldStore[]) =>
  saysTogether(
    stores.map((store) =>
      saysOfOne({ store, pages: store === JSONL_FS, failedWhere: () => WHERE[store] }),
    ),
    "sqlite",
  );
const failed = (thrown: Error) => saidTogether(TRIO).writeFailed(thrown, ME);
const since = (words: ShownWords): After => ({ is: "next-write-finishes", since: words });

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
    new StoreWriteError("evolu", FULL, []),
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
        "it's kept, and the next write puts it in sqlite and evolu too: don't run it again",
      ),
    ),
  ],
  [
    shownWords("SQLite's last step"),
    new StoreWriteError("sqlite", FULL, [JSONL_FS, "evolu"]),
    ["sqlite"],
    ["not-kept", "kept", "kept"],
    since(shownWords("it's kept, and the next write puts it in sqlite too: don't run it again")),
  ],
  [
    shownWords("the JSON store's undo alone"),
    new StoreUndoFailedError(JSONL_FS, shownWords("it may hold them"), { cause: FULL }),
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

  it.each(TRIO)("is where the store that refused says it was: %s", (store) => {
    // Act
    const { where } = failed(new StoreWriteError(store, FULL, []));

    // Assert
    expect(where).toStrictEqual(WHERE[store]);
  });

  it("is every store's, and nowhere, for a word off the repo's list", () => {
    // Arrange
    const unknown = new ValueUnknown({
      field: "sliceState",
      value: "frob",
      list: "states",
      known: [],
    });

    // Act
    const said = failed(unknown);

    // Assert
    expect(said).toMatchObject({ where: null, after: AGAIN });
    expect(said.stores).toHaveLength(TRIO.length);
  });
});

interface Over {
  readonly over: readonly HeldStore[];
  readonly pages: boolean;
}
const BOTH: readonly Over[] = [
  { over: ["sqlite", "evolu"], pages: false },
  { over: ["evolu", JSONL_FS], pages: true },
];

describe("how far a write through them goes", () => {
  it.each(BOTH)(
    "is each store, pages kept where one of them keeps any: $over",
    ({ over, pages }) => {
      // Act
      const { writesTo } = saidTogether(over);

      // Assert
      expect(writesTo).toStrictEqual({ stores: over.map((shown) => ({ shown })), pages });
    },
  );
});
