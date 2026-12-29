import { type DalboFacts, type FactStore, storeFolderSchema } from "dalbo-facts";
import { lockedBySomebody, sliceAddedFact, waitOf } from "dalbo-facts/shared-test";
import { holdsOpen, ownRowsOnly, type RowsInMemory } from "dalbo-store-interface/shared-test";
import { describe, expect, it, vi } from "vitest";
import { COMBINING } from "#shared-test/saidAs.ts";
import { devParityStore } from "#src/facts/devParityStore.ts";
import { ME } from "./together.ts";

/** Parity's two looks (slice-033, Design 5; bug 2; cases 6 to 9 and 13). */

const ONE = sliceAddedFact();
const TWO = sliceAddedFact({ sliceId: "slice-002" });

const LOCKED = lockedBySomebody(storeFolderSchema.parse("/stores/a"), waitOf(40).ms(), "sqlite");

/** How many bodies hold the lock, now and at most. */
class AtOnce {
  #now = 0;
  #most = 0;

  get now() {
    return this.#now;
  }

  get most() {
    return this.#most;
  }

  async during<R>(body: () => Promise<R>): Promise<R> {
    this.#now += 1;
    this.#most = Math.max(this.#most, this.#now);
    try {
      return await body();
    } finally {
      this.#now -= 1;
    }
  }
}

/** What's done in the pair. */
interface Meanwhile {
  /** Between SQLite's list and Evolu's, as another command's write is, unless the lock is held: no write lands then (C14). */
  readonly between: () => Promise<void>;
  /** Evolu's list is held back till this comes. */
  readonly gate: Promise<null>;
  /** As the lock is asked for: refused where it rejects. */
  readonly locking: () => Promise<void>;
}
const NOTHING: Meanwhile = {
  between: () => Promise.resolve(),
  gate: Promise.resolve(null),
  locking: () => Promise.resolve(),
};

const emptyRows = (): RowsInMemory => new Map();

/** A pair in memory, and what happened in it, in order. Evolu is listed once SQLite's list is read. */
const pair = (given: Partial<Meanwhile>) => {
  const { between, gate, locking } = { ...NOTHING, ...given };
  const sqlite = holdsOpen(emptyRows(), ME, () => false);
  const evolu = ownRowsOnly(emptyRows(), ME);
  const log = vi.fn<(done: "list" | "exclusive") => void>();
  const read = vi.fn<(listing: Promise<null>) => void>();
  const held = new AtOnce();
  const listed: typeof sqlite.list = (type) => {
    log("list");
    const rows = sqlite.list(type);
    read(rows.then(() => null));
    return rows;
  };
  const exclusive: typeof sqlite.exclusive = async (body) => {
    await locking();
    log("exclusive");
    return held.during(body);
  };
  const after: typeof evolu.list = async (type) => {
    await Promise.all([read.mock.lastCall?.[0], gate]);
    if (held.now === 0) await between();
    return evolu.list(type);
  };
  const store = devParityStore<DalboFacts>(
    {
      sqlite: { ...sqlite, list: listed, exclusive },
      evolu: { ...evolu, list: after },
      json: null,
    },
    COMBINING,
  );
  return { store, sqlite, evolu, held, done: () => log.mock.calls.flat() };
};

/** Another command's whole write, through both stores. */
const writtenBy = async (stores: readonly FactStore<DalboFacts>[]): Promise<void> => {
  await Promise.all(stores.map((store) => store.write([ONE])));
};

/** The gap where Evolu alone has the second slice. */
const TWO_ALONE = {
  name: "StoreParityError",
  gaps: [{ missingFrom: "sqlite", fact: { sliceId: "slice-002" } }],
};

describe("a gap found by a read", () => {
  it("that's another command's write landing between two lists isn't one: the second look agrees", async () => {
    // Arrange
    const made = pair({ between: () => writtenBy([made.sqlite, made.evolu]) });
    const { store, done } = made;

    // Act
    const listed = await store.list("sliceAdded");

    // Assert
    expect(listed).toHaveLength(1);
    expect(done()).toStrictEqual(["list", "exclusive", "list"]);
  });

  it("that's truly there is thrown, named, after two looks", async () => {
    // Arrange
    const { store, evolu, done } = pair({});
    await evolu.write([TWO]);

    // Act
    const listing = store.list("sliceAdded");

    // Assert
    await expect(listing).rejects.toMatchObject(TWO_ALONE);
    expect(done()).toStrictEqual(["list", "exclusive", "list"]);
  });
});

describe("a read's lock", () => {
  it("held past the wait is `StoreLocked`, and no gap", async () => {
    // Arrange
    const { store, evolu } = pair({ locking: () => Promise.reject(LOCKED) });
    await evolu.write([TWO]);

    // Act
    const listing = store.list("sliceAdded");

    // Assert
    await expect(listing).rejects.toBe(LOCKED);
  });

  it("isn't taken when the stores agree", async () => {
    // Arrange
    const { store, sqlite, evolu, done } = pair({});
    await writtenBy([sqlite, evolu]);

    // Act
    const listed = await store.list("sliceAdded");

    // Assert
    expect(listed).toHaveLength(1);
    expect(done()).toStrictEqual(["list"]);
  });
});

/** A list begun as a command's body runs, its look held at Evolu's list till `open`, the body long ended. */
const begunInABody = async () => {
  const gate = Promise.withResolvers<null>();
  const made = pair({ gate: gate.promise });
  const begun = await made.store.exclusive(() =>
    Promise.resolve({ listing: made.store.list("sliceAdded") }),
  );
  return {
    ...made,
    listing: begun.listing,
    open: () => {
      gate.resolve(null);
    },
  };
};

/** Fifty turns of promises alone, no time. */
const turns = (): Promise<null> =>
  Array.from({ length: 50 }, () => null).reduce(
    (before) => before.then(() => null),
    Promise.resolve(null),
  );

describe("a list begun by something else while a command's body runs (C21; case 20)", () => {
  it("looks again when the body has ended by the time its look does", async () => {
    // Arrange
    const { listing, open, sqlite, evolu, done } = await begunInABody();
    await writtenBy([sqlite, evolu]);

    // Act
    open();
    const listed = await listing;

    // Assert
    expect(listed).toHaveLength(1);
    expect(done()).toStrictEqual(["exclusive", "list", "exclusive", "list"]);
  });

  it("looks again when it's another body that runs by then", async () => {
    // Arrange
    const { store, listing, open, sqlite, evolu } = await begunInABody();

    // Act
    await store.exclusive(async () => {
      await writtenBy([sqlite, evolu]);
      open();
      // The first look ends in here.
      await turns();
    });
    const listed = await listing;

    // Assert
    expect(listed).toHaveLength(1);
  });
});

describe("several at once in one store", () => {
  it("take their second looks one at a time, each its own", async () => {
    // Arrange
    const { store, evolu, held, done } = pair({});
    await evolu.write([TWO]);

    // Act
    const lists = await Promise.allSettled([
      store.list("sliceAdded"),
      store.list("sliceAdded"),
      store.list("sliceStateSet"),
    ]);

    // Assert
    expect(lists.map(({ status }) => status)).toStrictEqual(["rejected", "rejected", "fulfilled"]);
    expect(held.most).toBe(1);
    expect(done().filter((each) => each === "exclusive")).toHaveLength(2);
  });

  it("wait for a command's exclusive, which waits for them, a refused one stopping none", async () => {
    // Arrange
    const { store, evolu, held } = pair({});
    await evolu.write([TWO]);

    // Act
    const [refused, failed, kept] = await Promise.allSettled([
      store.list("sliceAdded"),
      store.exclusive(() => Promise.reject(new Error("the body's own"))),
      store.exclusive(() => Promise.resolve("kept")),
    ]);

    // Assert
    expect(refused).toMatchObject({ status: "rejected", reason: TWO_ALONE });
    expect(failed).toMatchObject({ status: "rejected", reason: { message: "the body's own" } });
    expect(kept).toStrictEqual({ status: "fulfilled", value: "kept" });
    expect(held.most).toBe(1);
  });
});
