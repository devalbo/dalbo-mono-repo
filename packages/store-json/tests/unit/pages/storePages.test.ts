import {
  ANSWER,
  ANSWERS_1,
  MADE_UP,
  MADE_UP_ROWS as ROWS,
  SLICE_001,
} from "#tests/helpers/madeUp.ts";
import {
  at,
  AUTHOR,
  FILES,
  FIRST,
  holding,
  holdingNoMessagePages,
  LATE,
  LATE_PAGE,
  nameStale,
  PATHS,
} from "#tests/helpers/rowsHeld.ts";
import { describe, expect, it } from "vitest";
import { logOf, placedSchema } from "dalbo-store-json";
import { LOCK_FOLDER, logged } from "#shared-test/index.ts";

/** slice-033b: the JSON store's own pages, rendered and staged from, and its journal, never replayed on a store moved on. */

/** A store asked whether it's still current, and it isn't. */
const MOVED_ON = { stillCurrent: () => Promise.reject(new Error("moved on")) };
/** A newer dalbo's journal, which this one would take for torn and drop. */
const NEWER_JOURNAL = '{"rows":1}\n{"newer":true}';

describe("a journal left, the store moved on (case 8)", () => {
  it("is still there, the same, when the store is refused as it opens", async () => {
    // Arrange
    const storage = holding();
    storage.files.set(FILES.journal, NEWER_JOURNAL);

    // Act, Assert
    await expect(storage.open(AUTHOR, MOVED_ON)).rejects.toThrow("moved on");
    expect(storage.files.get(FILES.journal)).toBe(NEWER_JOURNAL);
  });

  it("is still there, the same, when the store is refused as it lists", async () => {
    // Arrange
    const storage = holding();
    const store = await storage.open(AUTHOR, MOVED_ON);
    storage.files.set(FILES.journal, NEWER_JOURNAL);

    // Act, Assert
    await expect(store.list("sliceAdded")).rejects.toThrow("moved on");
    expect(storage.files.get(FILES.journal)).toBe(NEWER_JOURNAL);
  });
});

describe("a journal left or none, as a store that moved on stages or lists (case 8)", () => {
  it("is still there, the same, when the staging is refused, its body never run and no page written", async () => {
    // Arrange
    const storage = holding();
    const store = await storage.open(AUTHOR, MOVED_ON);
    storage.files.set(FILES.journal, NEWER_JOURNAL);
    nameStale(storage, FIRST);
    const run: "run"[] = [];

    // Act
    const staging = store.staging(() => {
      run.push("run");
      return Promise.resolve();
    });

    // Assert
    await expect(staging).rejects.toThrow("moved on");
    expect(storage.files.get(FILES.journal)).toBe(NEWER_JOURNAL);
    expect([run, storage.files.has(at(FIRST))]).toStrictEqual([[], false]);
  });

  it("isn't asked about when no journal is there: an open and a list judge nothing again", async () => {
    // Arrange
    const store = await holding().open(AUTHOR, MOVED_ON);

    // Act, Assert
    const rows = await store.list("sliceAdded");
    expect(rows.length).toBeGreaterThan(0);
  });
});

describe("a staging", () => {
  it("runs its body under the lock, given every page the rows make, rendered before or not", async () => {
    // Arrange
    const storage = holding();
    const store = await storage.open(AUTHOR);
    const seen = () =>
      store.staging(({ pages }) => Promise.resolve([storage.lock.held.has(LOCK_FOLDER), pages]));

    // Act
    const [held, pages] = await seen();

    // Assert
    expect(held).toBe(true);
    expect(pages).toStrictEqual(expect.arrayContaining(PATHS));

    // Arrange
    await store.everyPage(false);

    // Act, Assert
    await expect(seen()).resolves.toStrictEqual([true, PATHS]);
    expect(storage.lock.held.size).toBe(0);
  });

  it.each([
    ["as the render left them", []],
    ["changed since", [LATE]],
  ])("writes a page named stale first, the logs %s (case 27)", async (_when, more) => {
    // Arrange
    const storage = holding();
    const store = await storage.open(AUTHOR);
    await store.everyPage(false);
    logged(storage.files, more);
    storage.files.delete(at(FIRST));
    nameStale(storage, FIRST);

    // Act
    const { there, pages } = await store.staging((staged) =>
      Promise.resolve({ there: storage.files.get(at(FIRST)), pages: staged.pages }),
    );

    // Assert
    expect(there).toBe(MADE_UP.of([...ROWS, ...more]).textOf(FIRST));
    expect(pages.includes(LATE_PAGE)).toBe(more.length > 0);
    expect(storage.files.has(FILES.pagesStale)).toBe(false);
  });
});

/** When it's named, and the render before that where there's one: told to write, not to look. */
type Named = readonly [
  when: "before any render" | "changed since the last",
  renders: readonly false[],
];
const NAMED: readonly Named[] = [
  ["before any render", []],
  ["changed since the last", [false]],
];

describe("a page another row names", () => {
  it.each(NAMED)(
    "is staged, rendered, and then looked at as current, %s (cl-rv1/380#2)",
    async (_when, renders) => {
      // Arrange
      const storage = holding();
      const store = await storage.open(AUTHOR);
      for (const onlyLooking of renders) await store.everyPage(onlyLooking);
      logged(storage.files, [ANSWER]);

      // Act, Assert
      await expect(store.staging(({ pages }) => Promise.resolve(pages))).resolves.toContain(
        ANSWERS_1,
      );

      // Act
      await store.everyPage(false);

      // Assert
      expect(storage.files.has(at(ANSWERS_1))).toBe(true);

      // Act
      const everyPage = await store.everyPage(true);
      const looked = everyPage.pages.find(({ page }) => page === ANSWERS_1);

      // Assert
      expect(looked?.found).toBe("current");
    },
  );
});

describe("what a staging leaves, and what it says", () => {
  it("says a torn line each time it's read: only a page's words are said once", async () => {
    // Arrange
    const storage = holding();
    const store = await storage.open(AUTHOR);
    const log = FILES.at(logOf(placedSchema.parse(LATE)));
    storage.files.set(log, '{"torn');

    // Act
    await store.everyPage(true);
    await store.everyPage(true);

    // Assert
    expect(storage.said).toHaveLength(2);
  });

  it("gives no page its flag turns off", async () => {
    // Arrange
    const storage = holdingNoMessagePages();
    const store = await storage.open(AUTHOR);

    // Act
    const pages = await store.staging((staged) => Promise.resolve(staged.pages));

    // Assert
    expect(pages.filter((page) => page.startsWith("sliks/"))).toStrictEqual([]);
    expect(pages).toContain(SLICE_001);
  });
});
