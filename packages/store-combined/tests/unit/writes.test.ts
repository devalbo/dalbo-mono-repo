import { shownWords } from "dalbo-brands";
import {
  type DalboFacts,
  type FactStore,
  filePathSchema,
  JSONL_FS,
  LabelRefused,
  labelSchema,
  StoreLocked,
  ValueUnknown,
  type Written,
} from "dalbo-facts";
import { idOf, lockedBySomebody, sliceAddedFact, waitOf } from "dalbo-facts/shared-test";
import { LineUnreadableError, lineAtSchema, StoreUndoFailedError } from "dalbo-store-interface";
import { TAKES_BACK_FOLDER } from "dalbo-store-interface/shared-test";
import { describe, expect, it, vi } from "vitest";
import { combining, ME, togetherBy, TRIO, trio } from "#tests/helpers/together.ts";

/** A write through the stores together, in chosen 1's order: what each refusal undoes, and what's still held (slice-003a3). */

const FACT = sliceAddedFact({});
const ROW = { id: idOf(FACT, ME), author: ME, fact: FACT };
const FULL = new Error("disk full");
const fails = () => Promise.reject(FULL);

type Store = FactStore<DalboFacts>;
/** A way a command's facts go in. */
interface Way {
  readonly way: ReturnType<typeof shownWords>;
  readonly put: (store: Store) => Promise<Written>;
}
const WAYS: readonly Way[] = [
  { way: shownWords("a write"), put: (store) => store.write([FACT]) },
  { way: shownWords("a keep"), put: (store) => store.keep([ROW]) },
  {
    way: shownWords("a write in exclusive"),
    put: (store) => store.exclusive(() => store.write([FACT])),
  },
];

describe.each(WAYS)("$way through the trio (slice-003a3, chosen 1)", ({ put }) => {
  it("goes into all three, and is listed once", async () => {
    // Arrange
    const { parity, holding, lock } = trio({});

    // Act
    const written = await put(parity);
    const listed = await parity.list("sliceAdded");
    await parity[Symbol.asyncDispose]();

    // Assert
    expect(written).toMatchObject({ written: 1, skipped: 0 });
    expect(holding()).toStrictEqual(TRIO);
    expect(listed).toHaveLength(1);
    expect(lock.held.size).toBe(0);
  });

  it("takes the JSON store's lock before SQLite's write opens, holding it as Evolu writes", async () => {
    // Arrange
    const look = vi.fn<() => Promise<void>>();
    const { parity, lock } = trio({ atSqlite: look, atEvolu: look });
    look.mockImplementation(() => {
      expect([lock.held.size, lock.tries()]).toStrictEqual([1, 1]);
      return Promise.resolve();
    });

    // Act
    await put(parity);

    // Assert
    expect(look.mock.calls.length).toBeGreaterThan(1);
  });
});

describe.each(WAYS)("$way refused by one of the trio (slice-003a3, chosen 1)", ({ put }) => {
  it("refused by the JSON store, is in none", async () => {
    // Arrange
    const { parity, holding } = trio({ atJson: fails });

    // Act
    const refused = put(parity);

    // Assert
    await expect(refused).rejects.toMatchObject({ store: JSONL_FS, heldBy: [], cause: FULL });
    expect(holding()).toStrictEqual([]);
  });

  it("refused by Evolu, is in none, the JSON store's undone under the lock", async () => {
    // Arrange
    const undoing = vi.fn<() => Promise<void>>();
    const { parity, holding, lock } = trio({ atEvolu: fails, undoing });
    undoing.mockImplementation(() => {
      expect(lock.held.size).toBe(1);
      return Promise.resolve();
    });

    // Act
    const refused = put(parity);

    // Assert
    await expect(refused).rejects.toMatchObject({ store: "evolu", heldBy: [], cause: FULL });
    expect(undoing).toHaveBeenCalledTimes(1);
    expect(holding()).toStrictEqual([]);
  });
});

describe.each(WAYS)("$way that SQLite fails once the others have it", ({ put }) => {
  it("not kept by its COMMIT, is held by the JSON store and Evolu, said", async () => {
    // Arrange
    const { parity, holding } = trio({ failingCommit: () => true });

    // Act
    const refused = put(parity);

    // Assert
    const said = { store: "sqlite", heldBy: [JSONL_FS, "evolu"] };
    await expect(refused).rejects.toMatchObject(said);
    expect(holding()).toStrictEqual(["evolu", JSONL_FS]);
  });

  it("before its COMMIT, is said to be held by them", async () => {
    // Arrange
    const { parity, holding } = trio({ afterOthers: fails });

    // Act
    const refused = put(parity);

    // Assert
    const said = { store: "sqlite", heldBy: [JSONL_FS, "evolu"], cause: FULL };
    await expect(refused).rejects.toMatchObject(said);
    expect(holding()).toStrictEqual(["evolu", JSONL_FS]);
  });
});

describe("an undo that fails too (slice-003a3, chosen 1)", () => {
  it("leaves the JSON store holding them, said, where Evolu refused", async () => {
    // Arrange
    const { parity, holding } = trio({ atEvolu: fails, undoing: fails });

    // Act
    const refused = parity.write([FACT]);

    // Assert
    await expect(refused).rejects.toMatchObject({ store: "evolu", heldBy: [JSONL_FS] });
    expect(holding()).toStrictEqual([JSONL_FS]);
  });

  it("says so when it's the JSON store's own write", async () => {
    // Arrange
    const undoFailed = new StoreUndoFailedError(JSONL_FS, shownWords("it may hold them"), {});
    const { parity } = trio({ atJson: () => Promise.reject(undoFailed) });

    // Act
    const refused = parity.write([FACT]);

    // Assert
    await expect(refused).rejects.toMatchObject({ store: JSONL_FS, heldBy: [JSONL_FS] });
  });
});

const LINE = lineAtSchema.parse({ log: "store/agents/agents.log.jsonl", line: 1 });

interface Met {
  readonly what: ReturnType<typeof shownWords>;
  readonly thrown: Error;
}
const AS_IT_IS: readonly Met[] = [
  {
    what: shownWords("a lock held past its wait"),
    thrown: lockedBySomebody(TAKES_BACK_FOLDER, waitOf(40).ms(), "folder"),
  },
  {
    what: shownWords("a word off the repo's list"),
    thrown: new ValueUnknown({ field: "sliceState", value: "nowhere", list: "states", known: [] }),
  },
  {
    what: shownWords("a label its rules refuse"),
    thrown: new LabelRefused("REASON_NEEDED", labelSchema.parse("accepted"), shownWords("no")),
  },
  {
    what: shownWords("a log's line gone bad"),
    thrown: new LineUnreadableError(
      { store: "jsonl-fs", root: filePathSchema.parse("/records") },
      LINE,
      shownWords("no"),
    ),
  },
];

describe("what the trio passes on as it is, whichever store met it", () => {
  it.each(AS_IT_IS)("$what", async ({ thrown }) => {
    // Arrange
    const met = () => Promise.reject(thrown);
    const byJson = trio({ atJson: met });
    const bySqlite = trio({ atSqlite: met });

    // Act
    const refused = await Promise.allSettled(
      [byJson, bySqlite].map(({ parity }) => parity.write([FACT])),
    );

    // Assert
    expect(refused).toStrictEqual([
      { status: "rejected", reason: thrown },
      { status: "rejected", reason: thrown },
    ]);
    expect([...byJson.holding(), ...bySqlite.holding()]).toStrictEqual([]);
  });

  it("what whoever put them together says is no store's fault, and that alone", async () => {
    // Arrange
    const theirs = new Error("no config to read");
    const told = { ...combining(), isNotTheStores: (thrown: Error) => thrown === theirs };
    const met = togetherBy({ atJson: () => Promise.reject(theirs) }, TRIO, told);
    const full = togetherBy({ atJson: fails }, TRIO, told);

    // Act
    const [passed, said] = await Promise.allSettled(
      [met, full].map(({ parity }) => parity.write([FACT])),
    );

    // Assert
    expect(passed).toStrictEqual({ status: "rejected", reason: theirs });
    expect(said).toMatchObject({ status: "rejected", reason: { store: JSONL_FS } });
  });
});

describe("what the trio passes on of a body, and of a lock", () => {
  it("a lock held past the wait, nothing written", async () => {
    // Arrange
    const { parity, holding, lock } = trio({});
    await lock.port.tryTake(TAKES_BACK_FOLDER);

    // Act
    const refused = parity.write([FACT]);

    // Assert
    await expect(refused).rejects.toBeInstanceOf(StoreLocked);
    expect(holding()).toStrictEqual([]);
  });

  it("anything else a body throws", async () => {
    // Arrange
    const { parity } = trio({});

    // Act
    const ran = parity.exclusive(fails);

    // Assert
    await expect(ran).rejects.toBe(FULL);
  });
});

describe("a list of the trio", () => {
  it.each(TRIO)("says a fact missing from %s alone", async (out) => {
    // Arrange
    const { parity, alone } = trio({});
    await Promise.all(TRIO.filter((each) => each !== out).map((each) => alone[each].write([FACT])));

    // Act
    const listing = parity.list("sliceAdded");

    // Assert
    const gaps = [{ id: ROW.id, author: ME, missingFrom: out }];
    await expect(listing).rejects.toMatchObject({ name: "StoreParityError", gaps });
  });
});
