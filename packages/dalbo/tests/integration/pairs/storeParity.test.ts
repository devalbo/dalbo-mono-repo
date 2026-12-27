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
import { describe, expect, it } from "vitest";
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
  type FactStore,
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

const KINDS = ["sliceAdded", "sliceStateSet", "sliceOwnerSet"] as const;
type Kind = (typeof KINDS)[number];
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

/** The stores, each kind's row landing between its first two stores' lists, but for `not`. */
const passing = (
  over: "pair" | "trio",
  { not = [], landed }: { not?: readonly Kind[]; landed?: () => Promise<void> } = {},
) => {
  const pause: PartsOptions["pause"] = landingBetween(async (type) => {
    if (!not.some((each) => each === type)) await stores.land(factOf(type));
  }, landed);
  const stores = partsInMemory(over, { pause });
  return stores;
};

const total = (listed: PartsInMemory["listed"]) =>
  Object.values(listed).reduce((sum, each) => sum + each, 0);

describe.each(["pair", "trio"] as const)(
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
      const said = await parity.list("sliceAdded").catch((error: unknown) => error);
      expect(said).toBeInstanceOf(StoreParityError);
      expect(said).toMatchObject({ gaps: [{ id }, ...(over === "trio" ? [{ id }] : [])] });
      expect({ listed: total(listed), taken: taken() }).toEqual({ listed: 2 * stores, taken: 1 });
    });

    it("P7: the same inside exclusive, after one look (case 7)", async () => {
      const { parity, strand, listed, taken } = partsInMemory(over);
      await strand(FACT.sliceAdded);
      const inside = parity.exclusive(() => parity.list("sliceAdded"));
      await expect(endsWithin(TURNS, inside)).rejects.toBeInstanceOf(StoreParityError);
      expect({ listed: total(listed), taken: taken() }).toEqual({ listed: stores, taken: 1 });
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

describe.each(["pair", "trio"] as const)(
  "lists at once, over the %s",
  { tags: ["joins:its-stores+parity"] },
  (over) => {
    it("P14: three kinds at once, a row landing in each, are all given (case 14)", async () => {
      const { parity } = passing(over);
      const lists = Promise.all(KINDS.map((kind) => parity.list(kind)));
      expect((await endsWithin(TURNS, lists)).map((rows) => rows.length)).toEqual([1, 1, 1]);
    });

    it("P14: two at once, one truly missing a row: that one says so, the other is given", async () => {
      const { parity, strand } = passing(over, { not: ["sliceStateSet"] });
      await strand(FACT.sliceStateSet);
      const both = Promise.allSettled([parity.list("sliceStateSet"), parity.list("sliceAdded")]);
      const [missing, given] = await endsWithin(TURNS, both);
      expect(missing.status === "rejected" && missing.reason).toBeInstanceOf(StoreParityError);
      expect(given).toMatchObject({ status: "fulfilled", value: [{ sliceId: "slice-001" }] });
    });

    it("P16: a list begun before exclusive waits for its body, and both end (case 16)", async () => {
      // The row has landed, and the first look's other stores wait here till the body runs.
      const { promise: running, resolve: bodyRuns } = Promise.withResolvers<null>();
      const { promise: met, resolve: hasLanded } = Promise.withResolvers<null>();
      const { parity } = passing(over, {
        not: ["sliceStateSet"],
        landed: async () => {
          hasLanded(null);
          await running;
        },
      });
      let ended = false;
      const list = parity.list("sliceAdded").finally(() => {
        ended = true;
      });
      await endsWithin(TURNS, met);
      const body = parity.exclusive(async () => {
        bodyRuns(null);
        const inside = await parity.list("sliceStateSet");
        await turnsGone(50);
        return { inside: inside.length, endedInside: ended };
      });
      expect(await endsWithin(TURNS, body)).toEqual({ inside: 0, endedInside: false });
      expect(await endsWithin(TURNS, list)).toHaveLength(1);
    });
  },
);

describe.each(["pair", "trio"] as const)(
  "a look its body doesn't outlast, over the %s",
  { tags: ["joins:its-stores+parity"] },
  (over) => {
    it.each(["none", "another"] as const)(
      "P17: begun by something else in a body, %s running as it ends: it looks again (case 20)",
      async (next) => {
        const { promise: nextRuns, resolve: runs } = Promise.withResolvers<null>();
        const { parity, taken } = passing(over, {
          // The row has landed; with another body to come, the look's other stores wait till it runs.
          landed: async () => {
            if (next === "another") await nextRuns;
          },
        });
        const begun: Promise<readonly unknown[]>[] = [];
        await parity.exclusive(async () => {
          begun.push(endsWithin(TURNS, parity.list("sliceAdded")));
          await turnsGone(20);
        });
        if (next === "another") {
          await parity.exclusive(async () => {
            runs(null);
            await turnsGone(50);
          });
        }
        expect((await Promise.all(begun)).map((rows) => rows.length)).toEqual([1]);
        // Each body's, and the second look's.
        expect(taken()).toBe(next === "another" ? 3 : 2);
      },
    );
  },
);

describe("parity's hold", { tags: ["joins:its-stores+parity"] }, () => {
  it("P12: under a hold it was given, a second look takes no lock again (case 12)", async () => {
    const storage = jsonStorage();
    await (await storage.open(AUTHOR)).write([FACT.sliceAdded]);
    const { parts, land } = partsInMemory("pair");
    await land(FACT.sliceAdded);
    let looks = 0;
    const evolu: FactStore<DalboFacts> | null = parts.evolu && {
      ...parts.evolu,
      // Behind at its first list, and not after: a gap that passes with the lock held.
      list: async (type) => {
        looks += 1;
        const rows = (await parts.evolu?.list(type)) ?? [];
        return looks === 1 ? [] : rows;
      },
    };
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
    expect({ looks, tries: storage.lock.tries() - before }).toEqual({ looks: 2, tries: 1 });
  });
});

describe("parity's open", { tags: ["joins:its-stores+parity"] }, () => {
  it("P10: the third store refusing, the first two are closed, last opened first (case 10)", async () => {
    const order: ShownWords[] = [];
    const { parts } = partsInMemory("trio");
    const noted = <T extends object>(name: ShownWords, store: T | null): Promise<T> => {
      if (store === null) throw new Error(`no ${name} here`);
      order.push(shownWords(`${name} opened`));
      return Promise.resolve({
        ...store,
        [Symbol.asyncDispose]: () => {
          order.push(shownWords(`${name} closed`));
          return Promise.resolve();
        },
      });
    };
    const refused = new Error("evolu won't open");
    const facts: Facts = {
      ...fakeContext().ctx.facts,
      openJson: () => noted(shownWords("json"), parts.json),
      openSqlite: () => noted(shownWords("sqlite"), parts.sqlite),
      openEvolu: () => Promise.reject(refused),
    };
    const judged = judgedStoreOf(LOCK_FOLDER, { is: "current" }, configOf("trio"));
    const relay = relayAddressSchema.parse(wsAt("localhost:9/"));
    const choice = {
      kind: "parity",
      author: AUTHOR,
      relay,
      held: null,
      stillCurrent: JUST_BUILT,
    } as const;
    await expect(parityOver(facts).open(judged, choice)).rejects.toBe(refused);
    expect(order).toEqual(["json opened", "sqlite opened", "sqlite closed", "json closed"]);
  });
});
