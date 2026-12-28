import { formatMessage } from "@optique/core/message";
import { setImmediate as nextTurn } from "node:timers/promises";
import { describe, expect, it } from "vitest";
import { type AlarmClock, whyOf } from "dalbo-facts";
import { factOf, sliceAddedFact, steppedClock } from "dalbo-facts/shared-test";
import { type JsonStorage, jsonStorageOf, LOCK_FOLDER } from "../../../shared-test/index.ts";
import { leftWords } from "#src/pages/pagesAfter.ts";
import {
  at,
  AUTHOR,
  counting,
  type Holders,
  leftIn,
  ONE,
  pagesNotRight,
  plain,
  TWO,
} from "#tests/helpers/afterWrite.ts";
import { jsonStorage, madeUp, SLICE_001, slicePage } from "#tests/helpers/madeUp.ts";

/** slice-033c, Design 13a: a write's pages, written once it has let the store go, under a lock of their own. */

describe("a write's pages (slice-033c, Design 13a)", () => {
  it("are made with the store let go and the pages' lock had, and nothing is left", async () => {
    // Arrange
    const { storage, made } = counting();
    const store = await storage.open(AUTHOR);

    // Act
    await store.write([ONE]);

    // Assert
    expect(made).toStrictEqual([[0, 1]]);
    expect(storage.files.has(at(SLICE_001))).toBe(true);
    expect([leftIn(storage), storage.said]).toStrictEqual([[], []]);
    expect([storage.lock.held.size, storage.pagesLock.held.size]).toStrictEqual([0, 0]);
  });

  it("are made once for all of a hold's writes, when it ends", async () => {
    // Arrange
    const { storage, made } = counting();
    const store = await storage.open(AUTHOR);

    // Act
    const during = await store.exclusive(async () => {
      await store.write([ONE]);
      await store.keep([]);
      await store.write([TWO]);
      return [leftIn(storage).length, made.length];
    });
    const times = made.length;
    const notRight = await pagesNotRight(storage);

    // Assert
    expect(during).toStrictEqual([2, 0]);
    expect(times).toBe(1);
    expect(notRight).toStrictEqual([]);
  });
});

/** A clock whose every wait lets whoever has the lock go on, as a real one's does. */
const lettingOthersGo = (): AlarmClock => {
  const clock = steppedClock();
  return {
    ...clock,
    sleep: async (ms) => {
      await nextTurn();
      await clock.sleep(ms);
    },
  };
};

/** Turn by turn, till so many writes have left their pages to be written: a real wait would outrun the clock above. */
const leftBy = async (storage: JsonStorage, writes: Holders): Promise<void> => {
  await nextTurn();
  if (leftIn(storage).length < writes) await leftBy(storage, writes);
};

describe("a write's pages, and others' at once", () => {
  it("are none for rows of kinds on no page, which leave nothing to do", async () => {
    // Arrange
    const { storage, made } = counting();
    const store = await storage.open(AUTHOR);

    // Act
    await store.write([factOf("repoNamed"), factOf("runStarted")].slice(0, 1));

    // Assert
    expect(made).toStrictEqual([]);
    expect(leftIn(storage)).toStrictEqual([]);
  });

  it("are worked out once for ten that wrote while another had the pages' lock, and each is right at the end", async () => {
    // Arrange
    const { storage, made } = counting();
    const numbers = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
    const stores = await Promise.all(
      numbers.map(() => storage.open(AUTHOR, { clock: lettingOthersGo() })),
    );

    const held = await storage.pagesLock.port.tryTake(LOCK_FOLDER);

    // Act
    const writes = Promise.all(
      stores.map((store, before) =>
        store.write([sliceAddedFact({ sliceId: `slice-10${String(before)}` })]),
      ),
    );
    await leftBy(storage, numbers.length);
    await held?.();
    await writes;
    const times = made.length;
    const notRight = await pagesNotRight(storage);

    // Assert
    expect(times).toBe(1);
    expect(leftIn(storage)).toStrictEqual([]);
    expect(storage.files.has(at(slicePage("slice-109")))).toBe(true);
    expect(notRight).toStrictEqual([]);
  });
});

/** The words a write ends with that has left its pages. */
const NOT_WRITTEN =
  /^dalbo: kept; its pages weren't written, and the next write that has a page does them\. Don't run it again \(/u;

/** What can stop all of a write's pages, once its facts are kept. */
const STOPS = {
  "the pages' lock not had": async (storage: JsonStorage) => {
    const store = await storage.open(AUTHOR);
    const release = await storage.pagesLock.port.tryTake(LOCK_FOLDER);
    return { store, over: () => release?.() ?? Promise.resolve() };
  },
  "the store moved on": async (storage: JsonStorage) => {
    const store = await storage.open(AUTHOR, {
      stillCurrent: () => Promise.reject(new Error("moved on")),
    });
    return { store, over: () => Promise.resolve() };
  },
};

describe("a write whose pages are stopped, its facts kept", () => {
  it.each<keyof typeof STOPS>(["the pages' lock not had", "the store moved on"])(
    "isn't refused, and says so, its pages the next write's: %s",
    async (stop) => {
      // Arrange
      const storage = jsonStorage();
      const { store, over } = await STOPS[stop](storage);

      // Act
      const written = await store.write([ONE]);
      const left = leftIn(storage);
      await over();
      const next = await storage.open(AUTHOR);
      await next.write([TWO]);
      const notRight = await pagesNotRight(storage);

      // Assert
      expect([written.written, left.length]).toStrictEqual([1, 1]);
      expect(plain(storage)).toStrictEqual([expect.stringMatching(NOT_WRITTEN)]);
      expect(leftIn(storage)).toStrictEqual([]);
      expect(notRight).toStrictEqual([]);
    },
  );

  it("says it in these words", () => {
    // Arrange
    const why = whyOf(new Error("moved on"));

    // Act
    const words = formatMessage(leftWords(why), { quotes: false });

    // Assert
    expect(words).toBe(
      "dalbo: kept; its pages weren't written, and the next write that has a page does them. Don't run it again (moved on)",
    );
  });
});

describe("a write whose flags can't be read", () => {
  it("is refused with nothing kept where its page is one they turn off, and not where it isn't", async () => {
    // Arrange
    const storage = jsonStorageOf({
      ...madeUp(),
      flags: () => () => Promise.reject(new Error("not a config")),
    });
    const store = await storage.open(AUTHOR);

    // Act
    const refused = store.write([factOf("slikWritten")]);
    await expect(refused).rejects.toThrow("not a config");
    const nothing = storage.files.size;
    const taken = await store.write([ONE]);

    // Assert
    expect([nothing, taken.written]).toStrictEqual([0, 1]);
    expect(storage.files.has(at(SLICE_001))).toBe(true);
  });
});
