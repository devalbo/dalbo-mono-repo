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
} from "../../../../helpers/json/madeUp.ts";
import { jsonStorageOf, JSON_ROOT } from "../../../../helpers/json/jsonStores.ts";
import { formatMessage, type Message } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { fileTextSchema } from "../../../../../src/facts/basics/paths.ts";
import { type FileOps, jsonPathSchema } from "../../../../../src/facts/json/fileOps.ts";
import { jsonFilesAt } from "../../../../../src/facts/json/jsonFiles.ts";
import { type PagePath, pagePathSchema } from "../../../../../src/facts/json/pages/pagesOfRows.ts";
import {
  pagesToWrite,
  rewritePages,
  staleIn,
} from "../../../../../src/facts/json/pages/pagesWritten.ts";
import { agentSchema } from "../../../../../src/facts/sliceSchema.ts";
import { memoryFileOps } from "../../../../helpers/json/memoryFileOps.ts";
import { logged } from "../../../../helpers/json/rendering.ts";
import { sliceAddedFact, stateSetFact } from "../../../../helpers/sliceFacts.ts";

/**
 * Design 7, cl-rp1's 5: the pages a write touches rewritten after its facts, under its hold; one
 * that can't be written said, the facts kept, and named in `store/pages-stale.jsonl` until a
 * write writes it.
 */

const AUTHOR = agentSchema.parse("cl-vk7");
const FILES = jsonFilesAt(JSON_ROOT);
const where = (page: PagePath) => jsonPathSchema.parse(`${JSON_ROOT}/${page}`);
const plain = (said: readonly Message[]) =>
  said.map((words) => formatMessage(words, { quotes: false }));

/** File operations over `files` whose `refused` operation on `path` fails, every time. */
const refusing = (
  files: ReturnType<typeof memoryFileOps>["files"],
  refused: "writeWhole" | "remove",
  path: string,
): FileOps => {
  const { ops } = memoryFileOps(files);
  const fails = (name: string, at: string) => name === refused && at === path;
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
    const pages = await pagesToWrite(pagePortsOver(failing), FILES, MADE_UP_ROWS, MADE_UP_ROWS);
    expect(await rewritePages(pagePortsOver(failing), FILES, pages, MADE_UP_ROWS, say)).toEqual([
      SLICE_001,
    ]);
    expect(plain(said)).toEqual([
      "dalbo: slices/slice-001/slice.md wasn't written: read-only; the facts are kept, and it's named in store/pages-stale.jsonl to be written at the next write",
    ]);
    expect(files.has(where(SLICE_002))).toBe(true);
    expect(staleIn(files.get(FILES.pagesStale) ?? null)).toEqual([SLICE_001]);
    const { ops } = memoryFileOps(files);
    const next = await pagesToWrite(pagePortsOver(ops), FILES, [], []);
    expect(next).toEqual([SLICE_001]);
    expect(await rewritePages(pagePortsOver(ops), FILES, next, MADE_UP_ROWS, say)).toEqual([]);
    expect(files.has(where(SLICE_001))).toBe(true);
    expect(files.has(FILES.pagesStale)).toBe(false);
  });

  it("names the stale list, and when that can't be written either, says so, the facts kept", async () => {
    const files = memoryFileOps().files;
    const said: Message[] = [];
    const failing = refusing(files, "remove", FILES.pagesStale);
    const pages = await pagesToWrite(pagePortsOver(failing), FILES, MADE_UP_ROWS, MADE_UP_ROWS);
    const left = await rewritePages(pagePortsOver(failing), FILES, pages, MADE_UP_ROWS, (words) => {
      said.push(words);
    });
    expect(left).toEqual([]);
    expect(plain(said)).toEqual([
      "dalbo: store/pages-stale.jsonl wasn't written: read-only; the facts are kept",
    ]);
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
    const pages = await pagesToWrite(pagePortsOver(ops), FILES, [], []);
    expect(await rewritePages(pagePortsOver(ops), FILES, pages, MADE_UP_ROWS, () => {})).toEqual(
      [],
    );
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
    const left = await rewritePages(
      pagePortsOver(ops),
      FILES,
      [MESSAGE_1],
      MADE_UP_ROWS,
      (words) => {
        said.push(words);
      },
    );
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
