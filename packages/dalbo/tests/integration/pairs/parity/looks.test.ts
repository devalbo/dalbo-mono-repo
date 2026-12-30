import { SAID_NOTHING } from "#shared-test/opening.ts";
import { combining, partsBy } from "#shared-test/saidAs.ts";
import { type ShownWords, shownWords } from "dalbo-brands";
import { JUST_BUILT } from "#src/commands/store/judged.ts";
import { timedBy, steppedClock, wsAt, lockedBySomebody } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { parityOver } from "#src/adapters/opening/parity.ts";
import type { Facts } from "#src/adapters/folderPorts.ts";
import { devParityStore } from "dalbo-store-combined";
import {
  holdLock,
  lockWaitMsSchema,
  TEN_SECONDS,
  relayAddressSchema,
  type DalboFacts,
  type FactType,
  storeFolderSchema,
} from "dalbo-facts";
import { judgedStoreOf } from "#src/facts/layout/version.ts";
import { StoreParityError } from "dalbo-store-interface";
import { fakeContext } from "#tests/helpers/fakeContext.ts";
import { jsonStorage } from "#tests/helpers/jsonStores.ts";
import { LOCK_FOLDER } from "dalbo-store-json/shared-test";
import { configOf, THIS_REPO, newest } from "#tests/helpers/storeConfigs.ts";
import { AUTHOR, partsInMemory, type PartsInMemory } from "#tests/helpers/across/partsInMemory.ts";
import { endsWithin } from "#tests/helpers/across/turns.ts";
import { FACT, type Over, OVERS, passing, TURNS } from "#tests/integration/pairs/parity/passing.ts";

/**
 * slice-033's parity at its seam (its contract, cases 6 to 10, and 12): `devParityStore` over
 * stores in memory, a row landing between two stores' lists every time, never by chance.
 */

const total = (listed: PartsInMemory["listed"]) =>
  Object.values(listed).reduce((sum, each) => sum + each, 0);

const storesIn = (over: Over) => (over === "trio" ? 3 : 2);

describe.each(OVERS)(
  "parity's two looks, over the %s",
  { tags: ["joins:its-stores+parity"] },
  (over) => {
    it("P6: a row landing between two stores' lists is given, after one taking (case 6)", async () => {
      // Arrange
      const { parity, taken } = passing(over);

      // Act, Assert
      await expect(endsWithin(TURNS, parity.list("sliceAdded"))).resolves.toHaveLength(1);
      expect(taken()).toBe(1);
    });

    it("P7: a row truly missing is said, after two looks (case 7)", async () => {
      // Arrange
      const { parity, strand, listed, taken } = partsInMemory(over, {});
      const id = await strand(FACT.sliceAdded);

      // Act
      const listing = parity.list("sliceAdded");

      // Assert
      await expect(listing).rejects.toBeInstanceOf(StoreParityError);
      const gaps = Array.from({ length: storesIn(over) - 1 }, () => ({ id }));
      await expect(listing).rejects.toMatchObject({ gaps });
      expect({ listed: total(listed), taken: taken() }).toStrictEqual({
        listed: 2 * storesIn(over),
        taken: 1,
      });
    });
  },
);

describe.each(OVERS)(
  "parity's one look, and its lock refused, over the %s",
  { tags: ["joins:its-stores+parity"] },
  (over) => {
    it("P8: with no gap, exclusive is never taken (case 8)", async () => {
      // Arrange
      const { parity, land, listed, taken } = partsInMemory(over, {});
      await land(FACT.sliceAdded);

      // Act, Assert
      await expect(parity.list("sliceAdded")).resolves.toHaveLength(1);
      expect({ listed: total(listed), taken: taken() }).toStrictEqual({
        listed: storesIn(over),
        taken: 0,
      });
    });

    it("P9: a gap, and the lock held past its wait, is the lock's refusal (case 9)", async () => {
      // Arrange
      const folder = storeFolderSchema.parse("/stores/repo");
      const locked = lockedBySomebody(folder, lockWaitMsSchema.parse(200), "folder");
      const { parity, strand } = partsInMemory(over, { refusing: () => locked });
      await strand(FACT.sliceAdded);

      // Act, Assert
      await expect(parity.list("sliceAdded")).rejects.toBe(locked);
    });
  },
);

type Evolu = PartsInMemory["parts"]["evolu"];
/** Evolu's store behind at its first list, and not after: a gap that passes with the lock held. */
const behindAtFirst = (evolu: Evolu) => {
  const looked: FactType<DalboFacts>[] = [];
  const behind: Evolu = {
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
    // Arrange
    const storage = jsonStorage();
    const opened = await storage.open(AUTHOR);
    await opened.write([FACT.sliceAdded]);
    const { parts, land } = partsInMemory("pair", {});
    await land(FACT.sliceAdded);
    const { looked, behind: evolu } = behindAtFirst(parts.evolu);
    const before = storage.lock.tries();

    // Act
    const given = await holdLock(
      {
        lock: storage.lock.port,
        timing: timedBy(steppedClock(0)),
        folder: LOCK_FOLDER,
        lockWait: TEN_SECONDS,
      },
      async (held) => {
        const json = await storage.open(AUTHOR, { held });
        return endsWithin(
          TURNS,
          devParityStore(partsBy({ ...parts, evolu, json }), combining()).list("sliceAdded"),
        );
      },
    );

    // Assert
    expect(given).toHaveLength(1);
    expect({ looks: looked.length, tries: storage.lock.tries() - before }).toStrictEqual({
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
    // Arrange
    const order: ShownWords[] = [];
    const { parts } = partsInMemory("trio", {});
    const noted = notedIn((words) => {
      order.push(words);
    });
    const refused = new Error("evolu won't open");
    const facts: Facts = {
      ...fakeContext({}).ctx.facts,
      openJson: () => noted(shownWords("json"), parts.json),
      openSqlite: () => noted(shownWords("sqlite"), parts.sqlite),
      openEvolu: () => Promise.reject(refused),
    };
    const judged = judgedStoreOf(
      LOCK_FOLDER,
      { is: "current" },
      configOf("trio", THIS_REPO, newest),
    );
    const relay = relayAddressSchema.parse(wsAt("localhost:9/"));
    const choice: Choice = {
      kind: "parity",
      author: AUTHOR,
      relay,
      held: null,
      stillCurrent: JUST_BUILT,
      met: SAID_NOTHING,
    };

    // Act, Assert
    await expect(parityOver(facts).open(judged, choice)).rejects.toBe(refused);
    expect(order).toStrictEqual(["sqlite opened", "json opened", "json closed", "sqlite closed"]);
  });
});
