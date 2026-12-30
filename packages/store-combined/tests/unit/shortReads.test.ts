import { type DalboFacts, type FactId, type HeldStore, JSONL_FS } from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { describe, expect, it, vi } from "vitest";
import { type Combining, devParityStore, type ParityParts } from "dalbo-store-combined";
import {
  holdsOpen,
  lockedInMemory,
  ownRowsOnly,
  type RowsInMemory,
} from "dalbo-store-interface/shared-test";
import { StoreParityError } from "dalbo-store-interface";
import { explainedBy } from "#src/stopped/explained.ts";
import { shortReadsOver } from "#src/shortReads.ts";
import { combining, lastOf, ME, togetherBy, trio } from "#tests/helpers/together.ts";

/** How the combined store reads for a command's two calls (slice-033c, Design 11; combinedStore.contract.ts). */

const [ONE, TWO] = [sliceAddedFact(), sliceAddedFact({ sliceId: "slice-002" })];
const NONE = new Set<FactId>();

const emptyRows = (): RowsInMemory => new Map();

const stored = () => {
  const [inSqlite, inEvolu] = [emptyRows(), emptyRows()];
  const locks = vi.fn<() => null>(() => null);
  const held = holdsOpen(inSqlite, ME, () => false);
  const exclusive: typeof held.exclusive = (body) => {
    locks();
    return held.exclusive(body);
  };
  return {
    sqlite: { ...held, exclusive },
    evolu: ownRowsOnly(inEvolu, ME),
    inSqlite,
    inEvolu,
    locks,
  };
};

type Writes = Pick<ReturnType<typeof ownRowsOnly>, "write">;

/** What the two hold, and how each is written, from beside the store that puts them together. */
interface Inside {
  readonly sqlite: Writes;
  readonly evolu: Writes;
  readonly inSqlite: RowsInMemory;
}

/** SQLite and Evolu in memory; `during` done once, as Evolu's rows are listed: after SQLite's have been read. */
const pair = (during: (stores: Inside) => Promise<void>) => {
  const inside = stored();
  const { sqlite, evolu } = inside;
  const once = vi.fn<typeof during>().mockResolvedValue().mockImplementationOnce(during);
  const list: typeof evolu.list = async (kind) => {
    await once(inside);
    return evolu.list(kind);
  };
  const parts: ParityParts<DalboFacts> = {
    heldOpen: sqlite,
    takenBack: null,
    last: lastOf({ ...evolu, list }),
  };
  return { ...inside, parity: devParityStore(parts, combining()) };
};

describe("the combined store, its kinds read together", () => {
  it("are its first store's, with no lock, where the others agree", async () => {
    // Arrange
    const { parity, locks } = pair(() => Promise.resolve());
    await parity.write([ONE]);

    // Act
    const read = await parity.readTogether(["sliceAdded", "sliceStateSet"]);
    const listed = await parity.list("sliceAdded");

    // Assert
    expect(read.list("sliceAdded")).toStrictEqual(listed);
    expect(read.list("sliceStateSet")).toStrictEqual([]);
    expect(locks).not.toHaveBeenCalled();
  });

  it("leave out a write that landed after the first was read, with no gap and no lock", async () => {
    // Arrange
    const { parity, locks } = pair(async ({ sqlite, evolu }) => {
      await sqlite.write([ONE]);
      await evolu.write([ONE]);
    });

    // Act
    const read = await parity.readTogether(["sliceAdded"]);

    // Assert
    expect(read.list("sliceAdded")).toStrictEqual([]);
    expect(locks).not.toHaveBeenCalled();
  });
});

describe("the combined store's kinds, a write undone as they're read", () => {
  it("haven't a row the first gave and no store has any more", async () => {
    // Arrange
    const { parity, inSqlite, sqlite, evolu } = pair(({ inSqlite: rows }) => {
      rows.delete(idOf(TWO, ME));
      return Promise.resolve();
    });
    await sqlite.write([ONE, TWO]);
    await evolu.write([ONE]);

    // Act
    const read = await parity.readTogether(["sliceAdded"]);

    // Assert
    expect(inSqlite.size).toBe(1);
    expect(read.list("sliceAdded").map(({ sliceId }) => sliceId)).toStrictEqual(["slice-001"]);
  });
});

describe("the combined store's gap", () => {
  it("is looked at under the lock, and once it's gone there it's none", async () => {
    // Arrange
    const { sqlite, evolu, inEvolu } = stored();
    await sqlite.write([ONE]);
    const late: typeof sqlite.exclusive = async (body) => {
      await evolu.write([ONE]);
      return body();
    };
    const parity = devParityStore(
      { heldOpen: { ...sqlite, exclusive: late }, takenBack: null, last: lastOf(evolu) },
      combining(),
    );

    // Act
    const read = await parity.readTogether(["sliceAdded"]);

    // Assert
    expect(read.list("sliceAdded")).toHaveLength(1);
    expect(inEvolu.size).toBe(1);
  });

  it("still there under the lock is refused, each named, the lock taken once", async () => {
    // Arrange
    const { sqlite, evolu, locks } = stored();
    await sqlite.write([ONE]);
    const parity = devParityStore(
      { heldOpen: sqlite, takenBack: null, last: lastOf(evolu) },
      combining(),
    );

    // Act
    const read = parity.readTogether(["sliceAdded"]);

    // Assert
    await expect(read).rejects.toThrow(StoreParityError);
    expect(locks).toHaveBeenCalledTimes(1);
  });
});

/** The store whose lock is waited for, of `over`, or the folder's where none of them takes it. */
const waitedAt = async (over: readonly HeldStore[]) => {
  const at = vi.fn<(lock: HeldStore | "folder") => Promise<void>>(() => Promise.resolve());
  const { locking } = lockedInMemory();
  const told: Combining<DalboFacts> = {
    ...combining(),
    locked: { ...lockedInMemory(), locking: (body) => at("folder").then(() => locking(body)) },
  };
  const waits = (store: HeldStore) => ({ writeUnderWayEnds: () => at(store) });
  const { parts } = togetherBy({}, over, combining());
  const { heldOpen, takenBack } = parts;
  const parity = devParityStore(
    {
      ...parts,
      heldOpen: heldOpen === null ? null : { ...heldOpen, ...waits("sqlite") },
      takenBack: takenBack === null ? null : { ...takenBack, ...waits(JSONL_FS) },
    },
    told,
  );
  await parity.writeUnderWayEnds();
  return at.mock.calls.flat();
};

describe("a write under way, in the combined store", () => {
  it("is waited for at the first lock its writes take, and at no other", async () => {
    // Act
    const inTrio = await waitedAt(["sqlite", "evolu", JSONL_FS]);
    const inPair = await waitedAt(["sqlite", "evolu"]);

    // Assert
    expect(inTrio).toStrictEqual([JSONL_FS]);
    expect(inPair).toStrictEqual(["folder"]);
  });
});

describe("what's been added, in the combined store", () => {
  it("is SQLite's and the JSON store's, Evolu not asked where both are there", async () => {
    // Arrange
    const { alone, parity } = trio({});
    await alone.sqlite.write([ONE]);
    await alone[JSONL_FS].write([ONE]);

    // Act
    const added = await parity.addedSince("sliceAdded", NONE);

    // Assert
    expect(added).toMatchObject({ is: "added", rows: [{ sliceId: "slice-001" }] });
  });

  it.each<HeldStore>(["sqlite", JSONL_FS])("is refused where %s alone has a row", async (name) => {
    // Arrange
    const { alone, parity } = trio({});
    await alone[name].write([ONE]);

    // Act
    const added = parity.addedSince("sliceAdded", NONE);

    // Assert
    await expect(added).rejects.toThrow(StoreParityError);
  });

  it("asks Evolu where it's one of two", async () => {
    // Arrange
    const { sqlite, evolu } = stored();
    await sqlite.write([ONE]);
    const parity = devParityStore(
      { heldOpen: sqlite, takenBack: null, last: lastOf(evolu) },
      combining(),
    );

    // Act
    const added = parity.addedSince("sliceAdded", NONE);

    // Assert
    await expect(added).rejects.toThrow(StoreParityError);
  });
});

/** The three hold a slice, and the ids that were read have another's too, which none has. */
const gone = async () => {
  const { alone, parity } = trio({});
  await parity.write([ONE]);
  return { alone, parity, known: new Set([ONE, TWO].map((fact) => idOf(fact, ME))) };
};

describe("a row that was read and is gone, in the combined store", () => {
  it("from every store gives the kind whole", async () => {
    // Arrange
    const { parity, known } = await gone();

    // Act
    const since = await parity.addedSince("sliceAdded", known);

    // Assert
    expect(since).toMatchObject({ is: "whole", rows: [{ sliceId: "slice-001" }] });
  });

  it("from one alone is a gap, the kind read whole from each", async () => {
    // Arrange
    const { alone, parity, known } = await gone();
    await alone.sqlite.write([TWO]);

    // Act
    const since = parity.addedSince("sliceAdded", known);

    // Assert
    await expect(since).rejects.toThrow("1 facts held by one and not another");
  });
});

describe("the combined store's readings with its last store alone", () => {
  it("can't be made: neither of the stores it's read by is there", () => {
    // Arrange
    const { evolu, sqlite } = stored();

    // Act
    const made = () =>
      shortReadsOver({ heldOpen: null, takenBack: null, last: lastOf(evolu) }, sqlite.exclusive, {
        compared: [],
        explained: explainedBy(null),
      });

    // Assert
    expect(made).toThrow("can't happen: the combined store with its last store alone");
  });
});
