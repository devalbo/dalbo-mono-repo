import {
  MADE_UP_ROWS,
  MESSAGE_1,
  SLICE_001,
  SLICE_002,
  MADE_UP,
  madeUp,
  jsonStorage,
  pagePortsOver,
} from "#tests/helpers/madeUp.ts";
import {
  HOLDING_PAGES,
  jsonStorageOf,
  JSON_ROOT,
  memoryFileOps,
  staleNamesIn,
} from "#shared-test/index.ts";
import { formatMessage, type Message } from "@optique/core/message";
import { describe, expect, it, vi } from "vitest";
import { fileTextSchema, agentSchema } from "dalbo-facts";
import { type PagePath, pagePathSchema, type PagesOfRows } from "dalbo-store-interface";
import type { FileOps, JsonPath } from "#src/fileOps.ts";
import { jsonFilesAt, jsonPathSchema, rewritePages, staleIn } from "#src/index.ts";
import { pagesOwed } from "#src/pages/pagesWritten.ts";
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
  const { ops } = memoryFileOps(files, new Set());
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
    // Arrange
    const storage = jsonStorage();

    // Act
    const opened = await storage.open(AUTHOR);
    await opened.write([sliceAddedFact({}), stateSetFact({})]);

    // Assert
    expect(storage.files.get(where(SLICE_001))).toContain("sliceStateSet ");
    expect(storage.files.has(FILES.pagesStale)).toBe(false);
    expect(storage.said).toStrictEqual([]);
  });

  it("are asked of the rows once a write, however many it writes (slice-031b)", async () => {
    // Arrange
    const of = vi.fn<PagesOfRows["of"]>(MADE_UP.of);
    const storage = jsonStorageOf({ ...madeUp(), pages: { ...MADE_UP, of } });
    const store = await storage.open(AUTHOR);

    // Act
    await store.write([sliceAddedFact({}), sliceAddedFact({ sliceId: "slice-002" })]);

    // Assert
    expect([
      storage.files.has(where(SLICE_001)),
      storage.files.has(where(SLICE_002)),
    ]).toStrictEqual([true, true]);
    expect(of).toHaveBeenCalledTimes(1);
  });

  it("are none for a write about no slice, the stale list not touched", async () => {
    // Arrange
    const storage = jsonStorage();

    // Act
    const opened = await storage.open(AUTHOR);
    await opened.write([]);

    // Assert
    expect([...storage.files.keys()].filter((path) => path.endsWith(".md"))).toStrictEqual([]);
  });
});

describe("a page that can't be written", () => {
  it("is said, the facts kept, and named stale; the next write writes it and the name goes", async () => {
    // Arrange
    const { files } = memoryFileOps(new Map(), new Set());
    const said: Message[] = [];
    const say = (words: Message) => {
      said.push(words);
    };
    const failing = refusing(files, "writeWhole", where(SLICE_001));
    const pages = await pagesOwed(pagePortsOver(failing), FILES, ALL);

    // Act, Assert
    await expect(rewritten(pagePortsOver(failing, say), pages)).resolves.toStrictEqual([SLICE_001]);
    expect(plain(said)).toStrictEqual([
      "dalbo: slices/slice-001/slice.md wasn't written: read-only; the facts are kept, and it's named in store/pages-stale.jsonl to be written at the next write",
    ]);
    expect([files.has(where(SLICE_002)), staleNamesIn({ files })]).toStrictEqual([
      true,
      [SLICE_001],
    ]);

    // Arrange
    const { ops } = memoryFileOps(files, new Set());

    // Act
    const next = await pagesOwed(pagePortsOver(ops), FILES, NONE);
    const left = await rewritten(pagePortsOver(ops, say), next);

    // Assert
    expect([next, left]).toStrictEqual([[SLICE_001], []]);
    expect([files.has(where(SLICE_001)), files.has(FILES.pagesStale)]).toStrictEqual([true, false]);
  });
});

/** The made-up pages, one of which can't be worked out. */
const failingAtOne: PagesOfRows["of"] = (rows) => {
  const read = MADE_UP.of(rows);
  return {
    ...read,
    textOf: (page) => {
      if (page === SLICE_001) throw new Error("no such page");
      return read.textOf(page);
    },
  };
};

describe("a page that can't be named stale, or worked out", () => {
  it("is thrown where it can't be named stale either, so what asked for it is still there for the next write", async () => {
    // Arrange
    const { files } = memoryFileOps(new Map(), new Set());
    files.set(FILES.pagesStale, `{"page":"${SLICE_001}"}\n`);
    const failing = pagePortsOver(refusing(files, "remove", FILES.pagesStale));

    // Act
    const left = rewritten(failing, [SLICE_001]);

    // Assert
    await expect(left).rejects.toThrow("read-only");
  });

  it("is said and named stale where it can't be worked out, every other page written", async () => {
    // Arrange
    const { ops, files } = memoryFileOps(new Map(), new Set());
    const said: Message[] = [];
    const ports = pagePortsOver(ops, (words) => {
      said.push(words);
    });

    // Act
    const left = await rewritten({ ...ports, pages: { ...MADE_UP, of: failingAtOne } }, [
      SLICE_001,
      SLICE_002,
    ]);

    // Assert
    expect(left).toStrictEqual([SLICE_001]);
    expect(plain(said).join("")).toContain(`${SLICE_001} wasn't written: no such page`);
    expect(files.get(FILES.pagesStale)).toBe(`{"page":"${SLICE_001}"}\n`);
    expect(files.has(where(SLICE_002))).toBe(true);
  });
});

describe("the stale list", () => {
  it("is read a page a line, a torn line, another file's line and one naming no page left out", () => {
    // Arrange
    const text = fileTextSchema.parse(
      '{"page":"slices/slice-002/slice.md"}\n{"page":"slices/slice-001/sl\n{"log":"x"}\n{"page":"roadmap.md"}\n',
    );

    // Act, Assert
    expect(staleIn(text)).toStrictEqual([SLICE_002, "roadmap.md"]);
    expect(staleIn(null)).toStrictEqual([]);
  });

  it("writes a named page that isn't one, as roadmap.md, never, and drops its name", async () => {
    // Arrange
    const { files } = memoryFileOps(new Map(), new Set());
    files.set(FILES.pagesStale, '{"page":"roadmap.md"}\n');
    const { ops } = memoryFileOps(files, new Set());
    const pages = await pagesOwed(pagePortsOver(ops), FILES, NONE);

    // Act, Assert
    await expect(rewritten(pagePortsOver(ops), pages)).resolves.toStrictEqual([]);
    expect(files.has(where(pagePathSchema.parse("roadmap.md")))).toBe(false);
    expect(files.has(FILES.pagesStale)).toBe(false);
  });
});

const HAND_KEPT = "🐠 cl-vk7 → cl-rv1 @ Dec 20 10:00:00 UTC [msg 1]: kept by hand\n";

describe("the write check (slice-012c, Design 2)", () => {
  it("leaves a file at a page's path with no generated line as it is, says so, and names it stale", async () => {
    // Arrange
    const { files } = memoryFileOps(new Map(), new Set());
    files.set(where(MESSAGE_1), HAND_KEPT);
    const said: Message[] = [];
    const { ops } = memoryFileOps(files, new Set());
    const ports = pagePortsOver(ops, (words) => {
      said.push(words);
    });

    // Act
    const left = await rewritten(ports, [MESSAGE_1]);

    // Assert
    expect([left, files.get(where(MESSAGE_1))]).toStrictEqual([[MESSAGE_1], HAND_KEPT]);
    expect(plain(said)).toStrictEqual([
      `dalbo: ${MESSAGE_1} wasn't written: the file there has no "Rendered by dalbo" line, so it's kept by hand and left as it is; the facts are kept, and it's named in store/pages-stale.jsonl`,
    ]);
    expect(staleNamesIn({ files })).toStrictEqual([MESSAGE_1]);
  });
});
