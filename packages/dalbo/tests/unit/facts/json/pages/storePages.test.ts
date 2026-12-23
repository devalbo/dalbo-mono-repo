import { describe, expect, it } from "vitest";
import { type JsonPath, jsonPathSchema } from "../../../../../src/facts/json/fileOps.ts";
import { jsonFilesAt } from "../../../../../src/facts/json/jsonFiles.ts";
import { pagesMade } from "../../../../../src/pages/pagesMade.ts";
import { staleIn } from "../../../../../src/facts/json/pages/pagesWritten.ts";
import { agentSchema } from "../../../../../src/facts/sliceSchema.ts";
import { type PagePath, pagePathSchema } from "../../../../../src/facts/json/pages/pagesOfRows.ts";
import { pageText } from "../../../../../src/pages/kinds.ts";
import { logOf, placedSchema } from "../../../../../src/facts/json/logs.ts";
import { idOf } from "../../../../helpers/idOf.ts";
import { sliceAddedFact } from "../../../../helpers/sliceFacts.ts";
import { FLAGS_FILE } from "../../../../../src/workspace/workspaceConfig.ts";
import {
  JSON_ROOT,
  type JsonStorage,
  jsonStorage,
  LOCK_FOLDER,
} from "../../../../helpers/jsonStores.ts";
import { PAGE_ROWS } from "../../../../helpers/pages/pageRows.ts";
import { logged } from "../../../../helpers/pages/rendering.ts";
import { SLIK_ROWS } from "../../../pages/slikFixture.ts";

/** slice-033b: the JSON store's own pages, rendered and staged from, and its journal, never replayed on a store moved on. */

const AUTHOR = agentSchema.parse("cl-vk7");
const FILES = jsonFilesAt(JSON_ROOT);
const ROWS = [...PAGE_ROWS, ...SLIK_ROWS];
const at = (page: PagePath): JsonPath => jsonPathSchema.parse(`${JSON_ROOT}/${page}`);
const MADE = pagesMade(ROWS);
const PATHS = MADE.map(({ page }) => page);
const FIRST = PATHS[0] ?? expect.fail("no page made");

/** A slice added after the render, and its page. */
const LATE_FACT = sliceAddedFact({ sliceId: "slice-050" });
const LATE = { ...LATE_FACT, id: idOf(LATE_FACT, AUTHOR), author: AUTHOR };
const LATE_PAGE = pagePathSchema.parse("slices/slice-050/slice.md");

/** A storage whose logs hold `ROWS`. */
const holding = (): JsonStorage => {
  const storage = jsonStorage();
  logged(storage.files, ROWS);
  return storage;
};
const nameStale = (storage: JsonStorage, page: PagePath): void => {
  storage.files.set(FILES.pagesStale, `{"page":"${page}"}\n`);
};

/** Passes `times`, then refuses. */
const movingAfter = (times: number) => {
  let asked = 0;
  return () => {
    asked += 1;
    return asked <= times ? Promise.resolve() : Promise.reject(new Error("moved on"));
  };
};
/** A newer dalbo's journal, which this one would take for torn and drop. */
const NEWER_JOURNAL = '{"rows":1}\n{"newer":true}';

describe("a journal left, the store moved on (case 8)", () => {
  it("is still there, the same, when the store is refused as it opens", async () => {
    const storage = holding();
    storage.files.set(FILES.journal, NEWER_JOURNAL);
    await expect(storage.open(AUTHOR, { stillCurrent: movingAfter(0) })).rejects.toThrow(
      "moved on",
    );
    expect(storage.files.get(FILES.journal)).toBe(NEWER_JOURNAL);
  });

  it("is still there, the same, when the store is refused as it lists", async () => {
    const storage = holding();
    const store = await storage.open(AUTHOR, { stillCurrent: movingAfter(0) });
    storage.files.set(FILES.journal, NEWER_JOURNAL);
    await expect(store.list("sliceAdded")).rejects.toThrow("moved on");
    expect(storage.files.get(FILES.journal)).toBe(NEWER_JOURNAL);
  });

  it("is still there, the same, when the staging is refused, its body never run and no page written", async () => {
    const storage = holding();
    const store = await storage.open(AUTHOR, { stillCurrent: movingAfter(0) });
    storage.files.set(FILES.journal, NEWER_JOURNAL);
    nameStale(storage, FIRST);
    const run: string[] = [];
    const staging = store.staging(() => {
      run.push("run");
      return Promise.resolve();
    });
    await expect(staging).rejects.toThrow("moved on");
    expect(storage.files.get(FILES.journal)).toBe(NEWER_JOURNAL);
    expect([run, storage.files.has(at(FIRST))]).toEqual([[], false]);
  });

  it("isn't asked about when no journal is there: an open and a list judge nothing again", async () => {
    const store = await holding().open(AUTHOR, { stillCurrent: movingAfter(0) });
    expect((await store.list("sliceAdded")).length).toBeGreaterThan(0);
  });
});

describe("a staging", () => {
  it("runs its body under the lock, given every page the rows make, rendered before or not", async () => {
    const storage = holding();
    const store = await storage.open(AUTHOR);
    const seen = () =>
      store.staging(({ pages }) => Promise.resolve([storage.lock.held.has(LOCK_FOLDER), pages]));
    const [held, pages] = await seen();
    expect(held).toBe(true);
    expect(pages).toEqual(expect.arrayContaining(PATHS));
    await store.everyPage(false);
    expect(await seen()).toEqual([true, PATHS]);
    expect(storage.lock.held.size).toBe(0);
  });

  it.each([
    ["as the render left them", []],
    ["changed since", [LATE]],
  ])("writes a page named stale first, the logs %s (case 27)", async (_when, more) => {
    const storage = holding();
    const store = await storage.open(AUTHOR);
    await store.everyPage(false);
    logged(storage.files, more);
    storage.files.delete(at(FIRST));
    nameStale(storage, FIRST);
    const [there, pages] = await store.staging((staged) =>
      Promise.resolve([storage.files.get(at(FIRST)), staged.pages] as const),
    );
    expect(there).toBe(pageText(FIRST, [...ROWS, ...more]));
    expect(pages.includes(LATE_PAGE)).toBe(more.length > 0);
    expect(storage.files.has(FILES.pagesStale)).toBe(false);
  });
});

describe("what a staging leaves, and what it says", () => {
  it("leaves a page kept by hand, said once though the render said it too, and named stale", async () => {
    const storage = holding();
    storage.files.set(at(FIRST), "kept by hand\n");
    const store = await storage.open(AUTHOR);
    await store.everyPage(false);
    expect(storage.said.length).toBe(1);
    await store.staging(() => Promise.resolve());
    expect(storage.said.length).toBe(1);
    expect(storage.files.get(at(FIRST))).toBe("kept by hand\n");
    expect(staleIn(storage.files.get(FILES.pagesStale) ?? null)).toEqual([FIRST]);
  });

  it("says a torn line each time it's read: only a page's words are said once", async () => {
    const storage = holding();
    const store = await storage.open(AUTHOR);
    const log = FILES.at(logOf(placedSchema.parse(LATE)));
    storage.files.set(log, '{"torn');
    await store.everyPage(true);
    await store.everyPage(true);
    expect(storage.said.length).toBe(2);
  });

  it("gives no slik page with sliksPages off", async () => {
    const storage = holding();
    storage.files.set(
      jsonPathSchema.parse(`${JSON_ROOT}/${FLAGS_FILE}`),
      '{ "sliksPages": false }',
    );
    const store = await storage.open(AUTHOR);
    const pages = await store.staging((staged) => Promise.resolve(staged.pages));
    expect(pages.filter((page) => page.startsWith("sliks/"))).toEqual([]);
    expect(pages).toContain("slices.md");
  });
});
