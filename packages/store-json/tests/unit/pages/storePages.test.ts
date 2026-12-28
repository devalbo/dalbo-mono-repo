import {
  ANSWER,
  ANSWERS_1,
  MESSAGE_1,
  MADE_UP,
  MADE_UP_ROWS,
  SLICE_001,
  pagesMade,
  jsonStorage,
  jsonStorageWith,
} from "../../helpers/madeUp.ts";
import { describe, expect, it } from "vitest";
import { type JsonPath, jsonPathSchema } from "../../../src/fileOps.ts";
import { jsonFilesAt } from "../../../src/jsonFiles.ts";
import { staleIn } from "../../../src/pages/pagesWritten.ts";
import { agentSchema } from "dalbo-facts";
import { type PagePath, pagePathSchema } from "../../../src/pages/pagesOfRows.ts";
import { logOf, placedSchema } from "../../../src/logs.ts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { JSON_ROOT, type JsonStorage, LOCK_FOLDER, logged } from "../../../shared-test/index.ts";

/** slice-033b: the JSON store's own pages, rendered and staged from, and its journal, never replayed on a store moved on. */

const AUTHOR = agentSchema.parse("cl-vk7");
const FILES = jsonFilesAt(JSON_ROOT);
const ROWS = MADE_UP_ROWS;
const at = (page: PagePath): JsonPath => jsonPathSchema.parse(`${JSON_ROOT}/${page}`);
const MADE = pagesMade(ROWS);
const PATHS = MADE.map(({ page }) => page);
const FIRST = PATHS[0] ?? expect.fail("no page made");

/** A slice added after the render, and its page. */
const LATE_FACT = sliceAddedFact({ sliceId: "slice-050" });
const LATE = { ...LATE_FACT, id: idOf(LATE_FACT, AUTHOR), author: AUTHOR };
const LATE_PAGE = pagePathSchema.parse("slices/slice-050/slice.md");

/** `storage`, its logs holding `ROWS`. */
const withRows = (storage: JsonStorage) => {
  logged(storage.files, ROWS);
  return storage;
};
const holding = () => withRows(jsonStorage());
/** The same, its messages' pages off. */
const holdingNoMessagePages = () => withRows(jsonStorageWith(false));

/** The pages the stale list names. */
const staleNames = ({ files }: JsonStorage) => staleIn(files.get(FILES.pagesStale) ?? null);
const nameStale = (storage: JsonStorage, page: PagePath): void => {
  storage.files.set(FILES.pagesStale, `{"page":"${page}"}\n`);
};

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
    expect([run, storage.files.has(at(FIRST))]).toEqual([[], false]);
  });

  it("isn't asked about when no journal is there: an open and a list judge nothing again", async () => {
    // Arrange
    const store = await holding().open(AUTHOR, MOVED_ON);

    // Act, Assert
    expect((await store.list("sliceAdded")).length).toBeGreaterThan(0);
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
    expect(pages).toEqual(expect.arrayContaining(PATHS));

    // Arrange
    await store.everyPage(false);

    // Act, Assert
    expect(await seen()).toEqual([true, PATHS]);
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
      expect(await store.staging(({ pages }) => Promise.resolve(pages))).toContain(ANSWERS_1);

      // Act
      await store.everyPage(false);

      // Assert
      expect(storage.files.has(at(ANSWERS_1))).toBe(true);

      // Act
      const looked = (await store.everyPage(true)).pages.find(({ page }) => page === ANSWERS_1);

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
    expect(pages.filter((page) => page.startsWith("sliks/"))).toEqual([]);
    expect(pages).toContain(SLICE_001);
  });
});

describe("the pages with `messagePages` off", () => {
  it("are those of no message, rendered, staged and written", async () => {
    // Arrange
    const storage = holdingNoMessagePages();
    const store = await storage.open(AUTHOR);
    const shown = PATHS.filter((page) => !MADE_UP.flagged(page));

    // Assert
    expect(shown).not.toEqual(PATHS);

    // Act, Assert
    expect(await store.staging(({ pages }) => Promise.resolve(pages))).toEqual(shown);

    // Act
    await store.everyPage(false);

    // Assert
    expect(PATHS.filter((page) => storage.files.has(at(page)))).toEqual(shown);
  });

  it("leave a message's page named stale to the render that has them on", async () => {
    // Arrange
    const storage = holdingNoMessagePages();
    nameStale(storage, MESSAGE_1);
    const store = await storage.open(AUTHOR);

    // Act
    await store.write([LATE_FACT]);

    // Assert
    expect([storage.files.has(at(LATE_PAGE)), storage.files.has(at(MESSAGE_1))]).toEqual([
      true,
      false,
    ]);
  });
});

describe("a page kept by hand", () => {
  it("leaves a page kept by hand, said once though the render said it too, and named stale", async () => {
    // Arrange
    const storage = holding();
    storage.files.set(at(FIRST), "kept by hand\n");
    const store = await storage.open(AUTHOR);

    // Act
    await store.everyPage(false);

    // Assert
    expect(storage.said).toHaveLength(1);

    // Act
    await store.staging(() => Promise.resolve());

    // Assert
    expect(storage.said).toHaveLength(1);
    expect(storage.files.get(at(FIRST))).toBe("kept by hand\n");
    expect(staleNames(storage)).toStrictEqual([FIRST]);
  });

  it("is told of those staged, and no other", async () => {
    // Arrange
    const storage = holding();
    storage.files.set(at(SLICE_001), "written by hand");
    const store = await storage.open(AUTHOR);

    // Act, Assert
    expect(await store.staging(({ keptAmong }) => keptAmong(PATHS))).toEqual([SLICE_001]);
  });
});
