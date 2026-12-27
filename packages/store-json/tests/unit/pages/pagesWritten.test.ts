import {
  MADE_UP_LINE,
  MADE_UP_ROWS,
  MESSAGE_1,
  MESSAGE_6,
  SLICE_001,
  SLICE_002,
  MADE_UP,
  madeUp,
  jsonStorage,
  pagePortsOver,
  everyPageOver,
} from "../../helpers/madeUp.ts";
import { HOLDING_PAGES, jsonStorageOf, JSON_ROOT } from "../../../shared-test/jsonStores.ts";
import { formatMessage, type Message } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { fileTextSchema, agentSchema } from "dalbo-facts";
import { type FileOps, type JsonPath, jsonPathSchema } from "../../../src/fileOps.ts";
import { jsonFilesAt } from "../../../src/jsonFiles.ts";
import { type PagePath, pagePathSchema, type PagesOfRows } from "../../../src/pages/pagesOfRows.ts";
import { pagesOwed, rewritePages, staleIn } from "../../../src/pages/pagesWritten.ts";
import { memoryFileOps } from "../../../shared-test/memoryFileOps.ts";
import { logged } from "../../../shared-test/rendering.ts";
import { sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";

/**
 * Design 7, cl-rp1's 5: the pages a write touches rewritten after its facts, once it has let the store go; one
 * that can't be written said, the facts kept, and named in `store/pages-stale.jsonl` until a
 * write writes it.
 */

const AUTHOR = agentSchema.parse("cl-vk7");
const FILES = jsonFilesAt(JSON_ROOT);
const where = (page: PagePath) => jsonPathSchema.parse(`${JSON_ROOT}/${page}`);
const plain = (said: readonly Message[]) =>
  said.map((words) => formatMessage(words, { quotes: false }));

/** Every made-up row, and none. */
const ALL = { touching: MADE_UP_ROWS, rows: MADE_UP_ROWS };
const NONE = { touching: [], rows: MADE_UP_ROWS };
/** These pages made again from the made-up rows. */
const rewritten = (ports: ReturnType<typeof pagePortsOver>, pages: readonly PagePath[]) =>
  rewritePages(ports, FILES, { holding: HOLDING_PAGES, pages, rows: MADE_UP_ROWS });

/** File operations over `files` whose `refused` operation on `path` fails, every time. */
const refusing = (
  files: ReturnType<typeof memoryFileOps>["files"],
  refused: "writeWhole" | "remove",
  path: JsonPath,
): FileOps => {
  const { ops } = memoryFileOps(files);
  const fails = (name: typeof refused, at: JsonPath) => name === refused && at === path;
  return {
    ...ops,
    writeWhole: (at, text) =>
      fails("writeWhole", at) ? Promise.reject(new Error("read-only")) : ops.writeWhole(at, text),
    remove: (at) => (fails("remove", at) ? Promise.reject(new Error("read-only")) : ops.remove(at)),
  };
};

describe("a write's pages (Design 7)", () => {
  it("are written after its facts, each fact's, and nothing is left stale", async () => {
    const storage = jsonStorage();
    await (await storage.open(AUTHOR)).write([sliceAddedFact(), stateSetFact()]);
    expect(storage.files.get(where(SLICE_001))).toContain("sliceStateSet ");
    expect(storage.files.has(FILES.pagesStale)).toBe(false);
    expect(storage.said).toEqual([]);
  });

  it("are asked of the rows once a write, however many it writes (slice-031b)", async () => {
    let asked = 0;
    const counting = {
      ...MADE_UP,
      of: (rows: Parameters<typeof MADE_UP.of>[0]) => {
        asked += 1;
        return MADE_UP.of(rows);
      },
    };
    const storage = jsonStorageOf({ ...madeUp(), pages: counting });
    const store = await storage.open(AUTHOR);
    await store.write([sliceAddedFact(), sliceAddedFact({ sliceId: "slice-002" })]);
    expect([storage.files.has(where(SLICE_001)), storage.files.has(where(SLICE_002))]).toEqual([
      true,
      true,
    ]);
    expect(asked).toBe(1);
  });

  it("are none for a write about no slice, the stale list not touched", async () => {
    const storage = jsonStorage();
    await (await storage.open(AUTHOR)).write([]);
    expect([...storage.files.keys()].filter((path) => path.endsWith(".md"))).toEqual([]);
  });
});

describe("a page that can't be written", () => {
  it("is said, the facts kept, and named stale; the next write writes it and the name goes", async () => {
    const files = memoryFileOps().files;
    const said: Message[] = [];
    const say = (words: Message) => {
      said.push(words);
    };
    const failing = refusing(files, "writeWhole", where(SLICE_001));
    const pages = await pagesOwed(pagePortsOver(failing), FILES, ALL);
    expect(await rewritten(pagePortsOver(failing, say), pages)).toEqual([SLICE_001]);
    expect(plain(said)).toEqual([
      "dalbo: slices/slice-001/slice.md wasn't written: read-only; the facts are kept, and it's named in store/pages-stale.jsonl to be written at the next write",
    ]);
    expect(files.has(where(SLICE_002))).toBe(true);
    expect(staleIn(files.get(FILES.pagesStale) ?? null)).toEqual([SLICE_001]);
    const { ops } = memoryFileOps(files);
    const next = await pagesOwed(pagePortsOver(ops), FILES, NONE);
    expect(next).toEqual([SLICE_001]);
    expect(await rewritten(pagePortsOver(ops, say), next)).toEqual([]);
    expect(files.has(where(SLICE_001))).toBe(true);
    expect(files.has(FILES.pagesStale)).toBe(false);
  });

  it("is thrown where it can't be named stale either, so what asked for it is still there for the next write", async () => {
    // Arrange
    const files = memoryFileOps().files;
    files.set(FILES.pagesStale, `{"page":"${SLICE_001}"}\n`);
    const failing = pagePortsOver(refusing(files, "remove", FILES.pagesStale));

    // Act
    const left = rewritten(failing, [SLICE_001]);

    // Assert
    await expect(left).rejects.toThrow("read-only");
  });

  it("is said and named stale where it can't be worked out, every other page written", async () => {
    // Arrange
    const { ops, files } = memoryFileOps();
    const said: Message[] = [];
    const ports = pagePortsOver(ops, (words) => {
      said.push(words);
    });
    const { of } = MADE_UP;
    const failing: PagesOfRows["of"] = (rows) => ({
      ...of(rows),
      textOf: (page) => {
        if (page === SLICE_001) throw new Error("no such page");
        return of(rows).textOf(page);
      },
    });

    // Act
    const left = await rewritten({ ...ports, pages: { ...MADE_UP, of: failing } }, [
      SLICE_001,
      SLICE_002,
    ]);

    // Assert
    expect(left).toStrictEqual([SLICE_001]);
    expect(plain(said).join("")).toContain(`${SLICE_001} wasn't written: no such page`);
    expect(staleIn(files.get(FILES.pagesStale) ?? null)).toStrictEqual([SLICE_001]);
    expect(files.has(where(SLICE_002))).toBe(true);
  });
});

describe("the stale list", () => {
  it("is read a page a line, a torn line, another file's line and one naming no page left out", () => {
    const text = fileTextSchema.parse(
      '{"page":"slices/slice-002/slice.md"}\n{"page":"slices/slice-001/sl\n{"log":"x"}\n{"page":"roadmap.md"}\n',
    );
    expect(staleIn(text)).toEqual([SLICE_002, "roadmap.md"]);
    expect(staleIn(null)).toEqual([]);
  });

  it("writes a named page that isn't one, as roadmap.md, never, and drops its name", async () => {
    const files = memoryFileOps().files;
    files.set(FILES.pagesStale, '{"page":"roadmap.md"}\n');
    const { ops } = memoryFileOps(files);
    const pages = await pagesOwed(pagePortsOver(ops), FILES, NONE);
    expect(await rewritten(pagePortsOver(ops), pages)).toEqual([]);
    expect(files.has(where(pagePathSchema.parse("roadmap.md")))).toBe(false);
    expect(files.has(FILES.pagesStale)).toBe(false);
  });
});

const HAND_KEPT = "🐠 cl-vk7 → cl-rv1 @ Dec 20 10:00:00 UTC [msg 1]: kept by hand\n";

describe("the write check (slice-012c, Design 2)", () => {
  it("leaves a file at a page's path with no generated line as it is, says so, and names it stale", async () => {
    const files = memoryFileOps().files;
    files.set(where(MESSAGE_1), HAND_KEPT);
    const said: Message[] = [];
    const { ops } = memoryFileOps(files);
    const ports = pagePortsOver(ops, (words) => {
      said.push(words);
    });
    const left = await rewritten(ports, [MESSAGE_1]);
    expect([left, files.get(where(MESSAGE_1))]).toEqual([[MESSAGE_1], HAND_KEPT]);
    expect(plain(said)).toEqual([
      `dalbo: ${MESSAGE_1} wasn't written: the file there has no "Rendered by dalbo" line, so it's kept by hand and left as it is; the facts are kept, and it's named in store/pages-stale.jsonl`,
    ]);
    expect(staleIn(files.get(FILES.pagesStale) ?? null)).toEqual([MESSAGE_1]);
  });
});

describe("every page rendered again (slice-012c, part 8: pages render)", () => {
  it("writes each page the rows put there, then finds each current", async () => {
    const { ops, files } = memoryFileOps();
    logged(files, MADE_UP_ROWS);
    const first = (await everyPageOver(ops, false)).pages;
    expect(new Set(first.map(({ found }) => found))).toEqual(new Set(["written"]));
    expect(first.map(({ page }) => page)).toContain(MESSAGE_6);
    expect(files.get(where(MESSAGE_6))).toContain("slikWritten ");
    const again = (await everyPageOver(ops, false)).pages;
    expect(again.map(({ found }) => found)).toEqual(first.map(() => "current"));
  });

  it("checked, writes nothing, naming each page missing or stale", async () => {
    const { ops, files } = memoryFileOps();
    logged(files, MADE_UP_ROWS);
    await everyPageOver(ops, false);
    files.delete(where(MESSAGE_6));
    files.set(where(MESSAGE_1), `${MADE_UP_LINE}\nchanged\n`);
    const before = new Map(files);
    const checked = (await everyPageOver(ops, true)).pages;
    expect(checked.filter(({ found }) => found !== "current")).toEqual([
      { page: MESSAGE_1, found: "stale" },
      { page: MESSAGE_6, found: "missing" },
    ]);
    expect(files).toEqual(before);
  });

  it("leaves a page kept by hand, says so, finds it stale and names it so", async () => {
    const { ops, files } = memoryFileOps();
    logged(files, MADE_UP_ROWS);
    files.set(where(MESSAGE_1), HAND_KEPT);
    const said: Message[] = [];
    const { pages: found } = await everyPageOver(ops, false, {
      said: (words) => {
        said.push(words);
      },
    });
    expect(found.filter(({ found: each }) => each !== "written")).toEqual([
      { page: MESSAGE_1, found: "stale" },
    ]);
    expect([files.get(where(MESSAGE_1)), plain(said).length]).toEqual([HAND_KEPT, 1]);
    expect(staleIn(files.get(FILES.pagesStale) ?? null)).toEqual([MESSAGE_1]);
  });
});
