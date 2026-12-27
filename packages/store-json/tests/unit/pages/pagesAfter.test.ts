import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { formatMessage, type Message } from "@optique/core/message";
import { setImmediate as nextTurn } from "node:timers/promises";
import {
  type AlarmClock,
  agentSchema,
  factIdSchema,
  type LockHold,
  STORE_FILES,
  whyOf,
} from "dalbo-facts";
import { factOf, sliceAddedFact, stateSetFact, steppedClock } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import {
  JSON_ROOT,
  type JsonStorage,
  jsonStorageOf,
  LOCK_FOLDER,
} from "../../../shared-test/jsonStores.ts";
import { type JsonPath, jsonPathSchema } from "../../../src/fileOps.ts";
import { jsonFilesAt } from "../../../src/jsonFiles.ts";
import { EVERY_WORDS, leftWords, PagesAfterStore } from "../../../src/pages/pagesAfter.ts";
import type { PagePath } from "../../../src/pages/pagesOfRows.ts";
import {
  jsonStorage,
  MADE_UP,
  madeUp,
  pagesMade,
  SLICE_001,
  SLICE_002,
  slicePage,
} from "../../helpers/madeUp.ts";

/** slice-033c, Design 13a: a write's pages, written once it has let the store go, under a lock of their own. */

const AUTHOR = agentSchema.parse("cl-vk7");
const FILES = jsonFilesAt(JSON_ROOT);
const ONE = sliceAddedFact();
const TWO = sliceAddedFact({ sliceId: "slice-002" });
const LEFT = `${JSON_ROOT}/store/pages-to-write/`;
/** The name a write would give its own. */
const SOME_LEFT = jsonPathSchema.parse(`${LEFT}00000000-0000-4000-8000-000000000000.json`);
const at = (page: PagePath): JsonPath => jsonPathSchema.parse(`${JSON_ROOT}/${page}`);

const leftIn = ({ files }: JsonStorage): readonly JsonPath[] =>
  [...files.keys()].filter((path) => path.startsWith(LEFT));
const plain = ({ said }: JsonStorage) =>
  said.map((words: Message) => formatMessage(words, { quotes: false }));
/** The words a write ends with that has left its pages. */
const NOT_WRITTEN =
  /^dalbo: kept; its pages weren't written, and the next write does them\. Don't run it again \(/u;

/** Every page there as the rows there are now make it. */
const pagesRight = async (storage: JsonStorage): Promise<void> => {
  const store = await storage.open(AUTHOR);
  const { pages } = await store.everyPage(true);
  expect(pages.filter(({ found }) => found !== "current")).toStrictEqual([]);
};

const holdersSchema = counted("dalbos that have a lock", z.int().nonnegative());
type Holders = Inferred<typeof holdersSchema>;
/** A storage that counts how often pages are made, and says which locks were had as they were. */
const counting = () => {
  const made: (readonly Holders[])[] = [];
  const storage: JsonStorage = jsonStorageOf({
    ...madeUp(),
    pages: {
      ...MADE_UP,
      of: (rows) => {
        made.push([storage.lock.held.size, storage.pagesLock.held.size]);
        return MADE_UP.of(rows);
      },
    },
  });
  return { storage, made };
};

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

    // Assert
    expect(during).toStrictEqual([2, 0]);
    expect(made).toHaveLength(1);
    await pagesRight(storage);
  });

  it("are none for rows of kinds on no page, which leave nothing to do", async () => {
    // Arrange
    const { storage, made } = counting();
    const store = await storage.open(AUTHOR);

    // Act
    await store.write([factOf("repoNamed"), factOf("runStarted")].slice(0, 1));

    // Assert
    expect(made).toStrictEqual([]);
    expect([...storage.files.keys()].filter((path) => path.startsWith(LEFT))).toStrictEqual([]);
  });

  it("are worked out once for ten that wrote while another had the pages' lock, and each is right at the end", async () => {
    // Arrange
    const { storage, made } = counting();
    const numbers = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"] as const;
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

    // Assert
    expect(made).toHaveLength(1);
    expect(leftIn(storage)).toStrictEqual([]);
    expect(storage.files.has(at(slicePage("slice-109")))).toBe(true);
    await pagesRight(storage);
  });
});

/** What can stop all of a write's pages, once its facts are kept. */
const STOPS = {
  "the pages' lock not had": async (storage: JsonStorage) => {
    const store = await storage.open(AUTHOR);
    const release = await storage.pagesLock.port.tryTake(LOCK_FOLDER);
    return { store, over: async () => release?.() };
  },
  "the store moved on": async (storage: JsonStorage) => {
    const store = await storage.open(AUTHOR, {
      stillCurrent: () => Promise.reject(new Error("moved on")),
    });
    return { store, over: () => Promise.resolve() };
  },
};

describe("a write whose pages are stopped, its facts kept", () => {
  it.each(["the pages' lock not had", "the store moved on"] as const)(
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

      // Assert
      expect([written.written, left.length]).toStrictEqual([1, 1]);
      expect(plain(storage)).toStrictEqual([expect.stringMatching(NOT_WRITTEN)]);
      expect(leftIn(storage)).toStrictEqual([]);
      await pagesRight(storage);
    },
  );

  it("says it in these words", () => {
    // Arrange
    const why = whyOf(new Error("moved on"));

    // Act
    const words = formatMessage(leftWords(why), { quotes: false });

    // Assert
    expect(words).toBe(
      "dalbo: kept; its pages weren't written, and the next write does them. Don't run it again (moved on)",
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

describe("a write that's undone", () => {
  it("is on no page, and what it left is gone, nothing said of it but its refusal", async () => {
    // Arrange
    const storage = jsonStorage();
    const store = await storage.open(AUTHOR);
    const undone = store.locking(async (hold) => {
      const done = await store.writeHeld([ONE], hold);
      await done.undo();
      throw new Error("another store refused it");
    });

    // Act
    await expect(undone).rejects.toThrow("another store refused it");

    // Assert
    expect([storage.files.has(at(SLICE_001)), leftIn(storage), storage.said]).toStrictEqual([
      false,
      [],
      [],
    ]);
  });
});

describe("a write under a hold it was given", () => {
  it("leaves its pages to whoever took the hold, who has them written once it has let go", async () => {
    // Arrange
    const storage = jsonStorage();
    const outer = await storage.open(AUTHOR);
    const under = async (held: LockHold): Promise<void> => {
      const store = await storage.open(AUTHOR, { held });
      await store.write([ONE]);
    };

    // Act
    await outer.locking(under);
    const before = [storage.files.has(at(SLICE_001)), leftIn(storage).length];
    const came = await outer.pagesLeft();
    const again = await outer.pagesLeft();

    // Assert
    expect(before).toStrictEqual([false, 1]);
    expect([came, again]).toStrictEqual(["written", "written"]);
    expect([storage.files.has(at(SLICE_001)), leftIn(storage)]).toStrictEqual([true, []]);
  });
});

describe("the pages' lock asked for with the store's in hand", () => {
  it("is thrown, a fault in the code, whichever way the store's was had", async () => {
    // Arrange
    const storage = jsonStorage();
    const store = await storage.open(AUTHOR);

    // Act
    const inIts = store.exclusive(() => store.everyPage(false));
    await expect(inIts).rejects.toThrow(PagesAfterStore);
    const given = store.locking(async (held) => {
      const under = await storage.open(AUTHOR, { held });
      return under.staging(() => Promise.resolve());
    });

    // Assert
    await expect(given).rejects.toThrow(STORE_FILES.pagesLock);
  });
});

describe("what's been left", () => {
  it.each(["", '{"rows":["a', '{"pages":["slices.md"]}', '{"rows":[]}', '{"rows":"every"}'])(
    "is every page where it can't be read, or says so, and is said and gone: %j",
    async (text) => {
      // Arrange
      const storage = jsonStorage();
      const store = await storage.open(AUTHOR);
      await store.write([ONE]);
      storage.files.delete(at(SLICE_001));
      storage.files.set(SOME_LEFT, text);

      // Act
      await store.write([TWO]);

      // Assert
      expect([storage.files.has(at(SLICE_001)), leftIn(storage)]).toStrictEqual([true, []]);
      expect(storage.said).toStrictEqual([EVERY_WORDS]);
    },
  );

  it("half written under a name of its own is a stopped write's, and is taken away unread", async () => {
    // Arrange
    const storage = jsonStorage();
    const store = await storage.open(AUTHOR);
    storage.files.set(jsonPathSchema.parse(`${SOME_LEFT}.writing`), "half");

    // Act
    await store.write([ONE]);

    // Assert
    expect([leftIn(storage), storage.said]).toStrictEqual([[], []]);
  });

  it("naming rows in no log makes no page, and goes with the rest", async () => {
    // Arrange
    const storage = jsonStorage();
    const store = await storage.open(AUTHOR);
    const id = factIdSchema.parse("0".repeat(22));
    storage.files.set(SOME_LEFT, JSON.stringify({ rows: [id] }));

    // Act
    const came = await store.pagesLeft();

    // Assert
    expect([came, leftIn(storage)]).toStrictEqual(["written", []]);
  });

  it("is on its page before a checkpoint stages, though its write was killed before its pages", async () => {
    // Arrange
    const storage = jsonStorage();
    const store = await storage.open(AUTHOR);
    await store.write([ONE]);
    await store.everyPage(false);
    const old = storage.files.get(at(SLICE_001));
    await store.locking(async (held) => {
      const killed = await storage.open(AUTHOR, { held });
      await killed.write([stateSetFact()]);
    });

    // Act
    const staged = await store.staging(() => Promise.resolve(storage.files.get(at(SLICE_001))));

    // Assert
    expect(old).not.toContain("sliceStateSet");
    expect(staged).toContain("sliceStateSet");
    expect(leftIn(storage)).toStrictEqual([]);
  });

  it("is seen to by a render of every page, and by a look at them left as it is", async () => {
    // Arrange
    const storage = jsonStorage();
    const store = await storage.open(AUTHOR);
    await store.locking(async (held) => {
      const killed = await storage.open(AUTHOR, { held });
      await killed.write([ONE]);
    });

    // Act
    await store.everyPage(true);
    const looked = leftIn(storage).length;
    await store.everyPage(false);

    // Assert
    expect([looked, leftIn(storage)]).toStrictEqual([1, []]);
    expect(pagesMade([]).length).toBe(0);
    await pagesRight(storage);
  });
});

describe("a page that can't be written", () => {
  it("is named stale and said, and what asked for it goes: the next write to leave anything has it", async () => {
    // Arrange
    const storage = jsonStorage();
    const store = await storage.open(AUTHOR);
    storage.files.set(at(SLICE_001), "kept by hand");

    // Act
    await store.write([ONE, TWO]);
    const [stale, left] = [storage.files.get(FILES.pagesStale), leftIn(storage)];
    storage.files.delete(at(SLICE_001));
    await store.write([stateSetFact({ sliceId: "slice-002" })]);

    // Assert
    expect([stale, left]).toStrictEqual([`{"page":"${SLICE_001}"}\n`, []]);
    expect(storage.said).toHaveLength(1);
    expect([storage.files.has(at(SLICE_002)), storage.files.has(FILES.pagesStale)]).toStrictEqual([
      true,
      false,
    ]);
    await pagesRight(storage);
  });
});
