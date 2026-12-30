import { describe, expect, it } from "vitest";
import { devParityStore } from "#src/facts/devParityStore.ts";
import { saidAs } from "#shared-test/saidAs.ts";
import {
  type DalboFacts,
  type FactId,
  FACTS,
  agentSchema,
  type FactStore,
  storeFolderSchema,
} from "dalbo-facts";
import { StoreParityError } from "#src/facts/parity/gaps.ts";
import {
  lockedBySomebody,
  waitOf,
  heldOver,
  memoryStore,
  type Row,
  sliceAddedFact,
} from "dalbo-facts/shared-test";

/** Parity's two looks (slice-033, Design 5; bug 2; cases 6 to 9 and 13). */

const AUTHOR = agentSchema.parse("agent-a");
const ONE = sliceAddedFact();
const TWO = sliceAddedFact({ sliceId: "slice-002" });

const LOCKED = lockedBySomebody(storeFolderSchema.parse("/stores/a"), waitOf(40).ms(), "sqlite");

/**
 * A pair in memory, and what happened in it, in order. Evolu is listed once SQLite's list is read, and
 * `between` runs between the two, as another command's write does, unless the lock is held: no write
 * lands then (C14). A `gate` holds Evolu's list back until the test opens it.
 */
const pair = (
  given: { between?: () => Promise<unknown>; locked?: boolean; gate?: Promise<unknown> } = {},
) => {
  const rows = {
    sqlite: new Map<FactId, Row<DalboFacts>>(),
    evolu: new Map<FactId, Row<DalboFacts>>(),
  };
  const sqlite = memoryStore(FACTS, rows.sqlite, AUTHOR);
  const evolu = memoryStore(FACTS, rows.evolu, AUTHOR);
  const log: ("list" | "exclusive")[] = [];
  const now = { held: 0, most: 0 };
  let read: Promise<unknown> = Promise.resolve();
  const store = devParityStore<DalboFacts>({
    sqlite: {
      ...saidAs("sqlite", heldOver(sqlite, rows.sqlite)),
      list: (type) => {
        log.push("list");
        const listed = sqlite.list(type);
        read = listed;
        return listed;
      },
      exclusive: async (body) => {
        if (given.locked === true) throw LOCKED;
        log.push("exclusive");
        now.held += 1;
        now.most = Math.max(now.most, now.held);
        try {
          return await body();
        } finally {
          now.held -= 1;
        }
      },
    },
    evolu: {
      ...saidAs("evolu", evolu),
      list: async (type) => {
        await Promise.all([read, given.gate]);
        if (now.held === 0) await given.between?.();
        return evolu.list(type);
      },
    },
    json: null,
  });
  return { store, sqlite, evolu, log, now };
};

/** Another command's whole write, through both stores. */
const writtenBy = (stores: readonly FactStore<DalboFacts>[]) =>
  Promise.all(stores.map((store) => store.write([ONE])));

/** The slices a `StoreParityError` names; anything else is thrown on. */
const gapsOf = async (listing: Promise<unknown>) => {
  const thrown = await listing.then(
    () => null,
    (error: unknown) => error,
  );
  if (thrown instanceof StoreParityError) {
    return thrown.gaps.map(
      ({ fact, missingFrom }) => `${String(fact["sliceId"])} not in ${missingFrom}`,
    );
  }
  throw new Error("no gap thrown", { cause: thrown });
};

describe("a gap found by a read", () => {
  it("that's another command's write landing between two lists isn't one: the second look agrees", async () => {
    const made = pair({ between: () => writtenBy([made.sqlite, made.evolu]) });
    await expect(made.store.list("sliceAdded")).resolves.toHaveLength(1);
    expect(made.log).toStrictEqual(["list", "exclusive", "list"]);
  });

  it("that's truly there is thrown, named, after two looks", async () => {
    const { store, evolu, log } = pair();
    await evolu.write([TWO]);
    await expect(gapsOf(store.list("sliceAdded"))).resolves.toStrictEqual([
      "slice-002 not in sqlite",
    ]);
    expect(log).toStrictEqual(["list", "exclusive", "list"]);
  });

  it("is `StoreLocked`, not a gap, when the lock is held past the wait", async () => {
    const { store, evolu } = pair({ locked: true });
    await evolu.write([TWO]);
    await expect(store.list("sliceAdded")).rejects.toBe(LOCKED);
  });

  it("is none when the stores agree, and no lock is taken", async () => {
    const { store, sqlite, evolu, log } = pair();
    await writtenBy([sqlite, evolu]);
    await expect(store.list("sliceAdded")).resolves.toHaveLength(1);
    expect(log).toStrictEqual(["list"]);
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

describe("a list begun by something else while a command's body runs (C21; case 20)", () => {
  it("looks again when the body has ended by the time its look does", async () => {
    const { listing, open, sqlite, evolu, log } = await begunInABody();
    await writtenBy([sqlite, evolu]);
    open();
    await expect(listing).resolves.toHaveLength(1);
    expect(log).toStrictEqual(["exclusive", "list", "exclusive", "list"]);
  });

  it("looks again when it's another body that runs by then", async () => {
    const { store, listing, open, sqlite, evolu } = await begunInABody();
    await store.exclusive(async () => {
      await writtenBy([sqlite, evolu]);
      open();
      // The first look ends in here: turns of promises alone, no time.
      for (let turn = 0; turn < 50; turn += 1) await Promise.resolve();
    });
    await expect(listing).resolves.toHaveLength(1);
  });
});

describe("several at once in one store", () => {
  it("take their second looks one at a time, each its own", async () => {
    const { store, evolu, log, now } = pair();
    await evolu.write([TWO]);
    const lists = [store.list("sliceAdded"), store.list("sliceAdded"), store.list("sliceStateSet")];
    const [one, two, three] = await Promise.allSettled(lists);
    expect([one?.status, two?.status, three?.status]).toStrictEqual([
      "rejected",
      "rejected",
      "fulfilled",
    ]);
    expect(now.most).toBe(1);
    expect(log.filter((each) => each === "exclusive")).toHaveLength(2);
  });

  it("wait for a command's exclusive, which waits for them, a refused one stopping none", async () => {
    const { store, evolu, now } = pair();
    await evolu.write([TWO]);
    const refused = gapsOf(store.list("sliceAdded"));
    const failed = store.exclusive(() => Promise.reject(new Error("the body's own")));
    const kept = store.exclusive(() => Promise.resolve("kept"));
    await expect(refused).resolves.toHaveLength(1);
    await expect(failed).rejects.toThrow("the body's own");
    await expect(kept).resolves.toBe("kept");
    expect(now.most).toBe(1);
  });
});
