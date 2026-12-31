import { describe, expect, it } from "vitest";
import { factIdSchema, type LockHold, STORE_FILES } from "dalbo-facts";
import { stateSetFact } from "dalbo-facts/shared-test";
import { JSON_ROOT } from "#shared-test/index.ts";
import { jsonPathSchema } from "#src/fileOps.ts";
import { EVERY_WORDS, PagesAfterStoreError } from "#src/pages/pagesAfter.ts";
import {
  at,
  AUTHOR,
  leftIn,
  ONE,
  pagesNotRight,
  SOME_LEFT,
  TWO,
} from "#tests/helpers/afterWrite.ts";
import { jsonStorage, SLICE_001, SLICE_002 } from "#tests/helpers/madeUp.ts";

/** slice-033c, Design 13a: what a write has left to be put on pages, and who sees to it. */

const STALE = jsonPathSchema.parse(`${JSON_ROOT}/store/pages-stale.jsonl`);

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
    await expect(inIts).rejects.toThrow(PagesAfterStoreError);
    const given = store.locking(async (held) => {
      const under = await storage.open(AUTHOR, { held });
      return under.staging(() => Promise.resolve());
    });

    // Assert
    await expect(given).rejects.toThrow(STORE_FILES.pagesLock);
  });
});

describe("what's been left, unreadable or of nothing", () => {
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
});

describe("what's been left by a write that was killed", () => {
  it("is on its page before a checkpoint stages, though its write was killed before its pages", async () => {
    // Arrange
    const storage = jsonStorage();
    const store = await storage.open(AUTHOR);
    await store.write([ONE]);
    await store.everyPage(false);
    const old = storage.files.get(at(SLICE_001));
    await store.locking(async (held) => {
      const killed = await storage.open(AUTHOR, { held });
      await killed.write([stateSetFact({})]);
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
    const notRight = await pagesNotRight(storage);

    // Assert
    expect([looked, leftIn(storage)]).toStrictEqual([1, []]);
    expect(notRight).toStrictEqual([]);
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
    const [stale, left] = [storage.files.get(STALE), leftIn(storage)];
    storage.files.delete(at(SLICE_001));
    await store.write([stateSetFact({ sliceId: "slice-002" })]);
    const notRight = await pagesNotRight(storage);

    // Assert
    expect([stale, left]).toStrictEqual([`{"page":"${SLICE_001}"}\n`, []]);
    expect(storage.said).toHaveLength(1);
    expect([storage.files.has(at(SLICE_002)), storage.files.has(STALE)]).toStrictEqual([
      true,
      false,
    ]);
    expect(notRight).toStrictEqual([]);
  });
});
