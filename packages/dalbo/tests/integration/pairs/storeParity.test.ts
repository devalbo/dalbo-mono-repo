import { type ShownWords, shownWords } from "dalbo-brands";
import { JUST_BUILT } from "#src/commands/store/judged.ts";
import {
  timedBy,
  steppedClock,
  wsAt,
  ownerSetFact,
  sliceAddedFact,
  stateSetFact,
} from "dalbo-facts/shared-test";
import { describe, expect, it, vi } from "vitest";
import { parityOver } from "#src/adapters/parity.ts";
import type { Facts } from "#src/adapters/ports.ts";
import { devParityStore } from "#src/facts/devParityStore.ts";
import {
  holdLock,
  StoreLocked,
  lockWaitMsSchema,
  TEN_SECONDS,
  relayAddressSchema,
  type DalboFacts,
  type FactOf,
  type FactType,
  storeFolderSchema,
} from "dalbo-facts";
import { judgedStoreOf } from "#src/facts/layout/version.ts";
import { StoreParityError } from "#src/facts/parity/gaps.ts";
import { fakeContext } from "#tests/helpers/fakeContext.ts";
import { jsonStorage } from "#tests/helpers/jsonStores.ts";
import { LOCK_FOLDER } from "dalbo-store-json/shared-test";
import { configOf } from "#tests/helpers/storeConfigs.ts";
import {
  AUTHOR,
  landingBetween,
  partsInMemory,
  type PartsInMemory,
  type PartsOptions,
} from "#tests/helpers/across/partsInMemory.ts";
import { endsWithin, turnsGone } from "#tests/helpers/across/turns.ts";

/**
 * slice-033's parity at its seam (its contract, cases 6 to 10, 12, 14, 16 and 20): `devParityStore` over
 * stores in memory, a row landing between two stores' lists every time, never by chance.
 */

type Kind = "sliceAdded" | "sliceStateSet" | "sliceOwnerSet";
const KINDS: readonly Kind[] = ["sliceAdded", "sliceStateSet", "sliceOwnerSet"];
type Over = "pair" | "trio";
const OVERS: readonly Over[] = ["pair", "trio"];
const FACT: Readonly<Record<Kind, FactOf<DalboFacts>>> = {
  sliceAdded: sliceAddedFact(),
  sliceStateSet: stateSetFact(),
  sliceOwnerSet: ownerSetFact(),
};
const factOf = (type: FactType<DalboFacts>): FactOf<DalboFacts> => {
  const kind = KINDS.find((each) => each === type);
  if (kind === undefined) throw new Error(`no ${type} here`);
  return FACT[kind];
};
/** Turns enough for any list here to end; one that needs more is waiting on itself. */
const TURNS = 2000;

interface Passing {
  readonly not?: readonly Kind[];
  readonly landed?: () => Promise<void>;
}
/** The stores, each kind's row landing between its first two stores' lists, but for `not`. */
const passingWith = (over: Over, { not, landed }: Passing) => {
  const pause: PartsOptions["pause"] = landingBetween(async (type) => {
    if (not?.some((each) => each === type) !== true) await stores.land(factOf(type));
  }, landed);
  const stores = partsInMemory(over, { pause });
  return stores;
};

const passing = (over: Over) => passingWith(over, {});
const saysParity = <T>(ended: PromiseSettledResult<T>) =>
  ended.status === "rejected" && ended.reason instanceof StoreParityError;

const total = (listed: PartsInMemory["listed"]) =>
  Object.values(listed).reduce((sum, each) => sum + each, 0);

describe.each(OVERS)(
  "parity's two looks, over the %s",
  { tags: ["joins:its-stores+parity"] },
  (over) => {
    const stores = over === "trio" ? 3 : 2;

    it("P6: a row landing between two stores' lists is given, after one taking (case 6)", async () => {
      const { parity, taken } = passing(over);
      expect(await endsWithin(TURNS, parity.list("sliceAdded"))).toHaveLength(1);
      expect(taken()).toBe(1);
    });

    it("P7: a row truly missing is said, after two looks (case 7)", async () => {
      const { parity, strand, listed, taken } = partsInMemory(over);
      const id = await strand(FACT.sliceAdded);
      const listing = parity.list("sliceAdded");
      await expect(listing).rejects.toBeInstanceOf(StoreParityError);
      const gaps = Array.from({ length: stores - 1 }, () => ({ id }));
      await expect(listing).rejects.toMatchObject({ gaps });
      expect({ listed: total(listed), taken: taken() }).toEqual({ listed: 2 * stores, taken: 1 });
    });

    it("P8: with no gap, exclusive is never taken (case 8)", async () => {
      const { parity, land, listed, taken } = partsInMemory(over);
      await land(FACT.sliceAdded);
      expect(await parity.list("sliceAdded")).toHaveLength(1);
      expect({ listed: total(listed), taken: taken() }).toEqual({ listed: stores, taken: 0 });
    });

    it("P9: a gap, and the lock held past its wait, is the lock's refusal (case 9)", async () => {
      const folder = storeFolderSchema.parse("/stores/repo");
      const locked = new StoreLocked(folder, lockWaitMsSchema.parse(200), "folder");
      const { parity, strand } = partsInMemory(over, { refusing: () => locked });
      await strand(FACT.sliceAdded);
      await expect(parity.list("sliceAdded")).rejects.toBe(locked);
    });
  },
);

describe.each(OVERS)(
  "lists at once, over the %s",
  { tags: ["joins:its-stores+parity"] },
  (over) => {
    it("P14: three kinds at once, a row landing in each, are all given (case 14)", async () => {
      const { parity } = passing(over);
      const lists = Promise.all(KINDS.map((kind) => parity.list(kind)));
      expect((await endsWithin(TURNS, lists)).map((rows) => rows.length)).toEqual([1, 1, 1]);
    });

    it("P14: two at once, one truly missing a row: that one says so, the other is given", async () => {
      const { parity, strand } = passingWith(over, { not: ["sliceStateSet"] });
      await strand(FACT.sliceStateSet);
      const both = Promise.allSettled([parity.list("sliceStateSet"), parity.list("sliceAdded")]);
      const [missing, given] = await endsWithin(TURNS, both);
      expect(saysParity(missing)).toBe(true);
      expect(given).toMatchObject({ status: "fulfilled", value: [{ sliceId: "slice-001" }] });
    });

    it("P16: a list begun before exclusive waits for its body, and both end (case 16)", async () => {
      // The row has landed, and the first look's other stores wait here till the body runs.
      const { promise: running, resolve: bodyRuns } = Promise.withResolvers<null>();
      const { promise: met, resolve: hasLanded } = Promise.withResolvers<null>();
      const { parity } = passingWith(over, {
        not: ["sliceStateSet"],
        landed: async () => {
          hasLanded(null);
          await running;
        },
      });
      const ended = vi.fn<() => void>();
      const list = parity.list("sliceAdded").finally(ended);
      await endsWithin(TURNS, met);
      const body = parity.exclusive(async () => {
        bodyRuns(null);
        const inside = await parity.list("sliceStateSet");
        await turnsGone(50);
        return { inside: inside.length, endedInside: ended.mock.calls };
      });
      expect(await endsWithin(TURNS, body)).toEqual({ inside: 0, endedInside: [] });
      expect(await endsWithin(TURNS, list)).toHaveLength(1);
    });
  },
);

/** A look begun by something else in a body, with another body to come or none: what it gave, and the takings. */
const lookOutlived = async (over: Over, next: "none" | "another") => {
  const { promise: nextRuns, resolve: runs } = Promise.withResolvers<null>();
  const { parity, taken } = passingWith(over, {
    // The row has landed; with another body to come, the look's other stores wait till it runs.
    landed: async () => {
      if (next === "another") await nextRuns;
    },
  });
  const { begun } = await parity.exclusive(async () => {
    const list = endsWithin(TURNS, parity.list("sliceAdded"));
    await turnsGone(20);
    return { begun: list };
  });
  if (next === "another") {
    await parity.exclusive(async () => {
      runs(null);
      await turnsGone(50);
    });
  }
  const rows = await begun;
  return { rows: rows.length, taken: taken() };
};

describe.each(OVERS)(
  "a look its body doesn't outlast, over the %s",
  { tags: ["joins:its-stores+parity"] },
  (over) => {
    // Each body's taking, and the second look's.
    it.each<[next: "none" | "another", taken: 2 | 3]>([
      ["none", 2],
      ["another", 3],
    ])(
      "P17: begun by something else in a body, %s running as it ends: it looks again (case 20)",
      async (next, taken) => {
        const looked = await lookOutlived(over, next);
        expect(looked).toEqual({ rows: 1, taken });
      },
    );
  },
);

type Evolu = PartsInMemory["parts"]["evolu"];
/** Evolu's store behind at its first list, and not after: a gap that passes with the lock held. */
const behindAtFirst = (evolu: Evolu) => {
  const looked: FactType<DalboFacts>[] = [];
  const behind: Evolu = evolu && {
    ...evolu,
    list: async (type) => {
      looked.push(type);
      const rows = await evolu.list(type);
      return looked.length === 1 ? [] : rows;
    },
  };
  return { looked, behind };
};

describe("parity's hold", { tags: ["joins:its-stores+parity"] }, () => {
  it("P12: under a hold it was given, a second look takes no lock again (case 12)", async () => {
    const storage = jsonStorage();
    await (await storage.open(AUTHOR)).write([FACT.sliceAdded]);
    const { parts, land } = partsInMemory("pair");
    await land(FACT.sliceAdded);
    const { looked, behind: evolu } = behindAtFirst(parts.evolu);
    const before = storage.lock.tries();
    const given = await holdLock(
      storage.lock.port,
      timedBy(steppedClock()),
      LOCK_FOLDER,
      async (held) => {
        const json = await storage.open(AUTHOR, { held });
        return endsWithin(TURNS, devParityStore({ ...parts, evolu, json }).list("sliceAdded"));
      },
      TEN_SECONDS,
    );
    expect(given).toHaveLength(1);
    expect({ looks: looked.length, tries: storage.lock.tries() - before }).toEqual({
      looks: 2,
      tries: 1,
    });
  });
});

/** A store as it's opened, its opening and its closing each told to `note`. */
const notedIn =
  (note: (words: ShownWords) => void) =>
  <T extends AsyncDisposable>(name: ShownWords, store: T | null): Promise<T> => {
    if (store === null) throw new Error(`no ${name} here`);
    note(shownWords(`${name} opened`));
    return Promise.resolve({
      ...store,
      [Symbol.asyncDispose]: () => {
        note(shownWords(`${name} closed`));
        return Promise.resolve();
      },
    });
  };
type Choice = Parameters<ReturnType<typeof parityOver>["open"]>[1];

describe("parity's open", { tags: ["joins:its-stores+parity"] }, () => {
  it("P10: the third store refusing, the first two are closed, last opened first (case 10)", async () => {
    const order: ShownWords[] = [];
    const { parts } = partsInMemory("trio");
    const noted = notedIn((words) => {
      order.push(words);
    });
    const refused = new Error("evolu won't open");
    const facts: Facts = {
      ...fakeContext().ctx.facts,
      openJson: () => noted(shownWords("json"), parts.json),
      openSqlite: () => noted(shownWords("sqlite"), parts.sqlite),
      openEvolu: () => Promise.reject(refused),
    };
    const judged = judgedStoreOf(LOCK_FOLDER, { is: "current" }, configOf("trio"));
    const relay = relayAddressSchema.parse(wsAt("localhost:9/"));
    const choice: Choice = {
      kind: "parity",
      author: AUTHOR,
      relay,
      held: null,
      stillCurrent: JUST_BUILT,
    };
    await expect(parityOver(facts).open(judged, choice)).rejects.toBe(refused);
    expect(order).toEqual(["json opened", "sqlite opened", "sqlite closed", "json closed"]);
  });
});
