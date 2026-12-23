import { formatMessage, type Message } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { fileTextSchema } from "../../../../../src/facts/basics/paths.ts";
import { type FileOps, jsonPathSchema } from "../../../../../src/facts/json/fileOps.ts";
import { jsonFilesAt } from "../../../../../src/facts/json/jsonFiles.ts";
import { SLICES_PAGE, slicePageOf } from "../../../../../src/pages/paths.ts";
import { type PagePath, pagePathSchema } from "../../../../../src/facts/json/pages/pagesOfRows.ts";
import {
  pagesToWrite,
  rewritePages,
  staleIn,
} from "../../../../../src/facts/json/pages/pagesWritten.ts";
import { sliceIdSchema } from "../../../../../src/facts/kinds/brands.ts";
import { agentSchema } from "../../../../../src/facts/sliceSchema.ts";
import { JSON_ROOT, jsonStorage, pagePortsOver } from "../../../../helpers/jsonStores.ts";
import { memoryFileOps } from "../../../../helpers/memoryFileOps.ts";
import { everyPageOver, logged } from "../../../../helpers/pages/rendering.ts";
import { PAGE_ROWS } from "../../../../helpers/pages/pageRows.ts";
import { mayWrite } from "../../../../../src/pages/kinds.ts";
import { SLIK_GENERATED } from "../../../../../src/pages/templates/sliks.ts";
import { SLIK_ROWS } from "../../../pages/slikFixture.ts";
import { sliceAddedFact, stateSetFact } from "../../../../helpers/sliceFacts.ts";

/**
 * Design 7, cl-rp1's 5: the pages a write touches rewritten after its facts, under its hold; one
 * that can't be written said, the facts kept, and named in `store/pages-stale.jsonl` until a
 * write writes it.
 */

const AUTHOR = agentSchema.parse("cl-vk7");
const FILES = jsonFilesAt(JSON_ROOT);
const SLICE_001 = slicePageOf(sliceIdSchema.parse("slice-001"));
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
  it("are written after its facts, its slice's and slices.md, and nothing is left stale", async () => {
    const storage = jsonStorage();
    await (await storage.open(AUTHOR)).write([sliceAddedFact(), stateSetFact()]);
    expect(storage.files.get(where(SLICE_001))).toContain("- **State:** building");
    expect(storage.files.get(where(SLICES_PAGE))).toContain(
      "[slice-001](slices/slice-001/slice.md)",
    );
    expect(storage.files.has(FILES.pagesStale)).toBe(false);
    expect(storage.said).toEqual([]);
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
    const pages = await pagesToWrite(pagePortsOver(failing), FILES, PAGE_ROWS, PAGE_ROWS);
    expect(await rewritePages(pagePortsOver(failing), FILES, pages, PAGE_ROWS, say)).toEqual([
      SLICE_001,
    ]);
    expect(plain(said)).toEqual([
      "dalbo: slices/slice-001/slice.md wasn't written: read-only; the facts are kept, and it's named in store/pages-stale.jsonl to be written at the next write",
    ]);
    expect(files.has(where(SLICES_PAGE))).toBe(true);
    expect(staleIn(files.get(FILES.pagesStale) ?? null)).toEqual([SLICE_001]);
    const { ops } = memoryFileOps(files);
    const next = await pagesToWrite(pagePortsOver(ops), FILES, [], []);
    expect(next).toEqual([SLICE_001]);
    expect(await rewritePages(pagePortsOver(ops), FILES, next, PAGE_ROWS, say)).toEqual([]);
    expect(files.has(where(SLICE_001))).toBe(true);
    expect(files.has(FILES.pagesStale)).toBe(false);
  });

  it("names the stale list, and when that can't be written either, says so, the facts kept", async () => {
    const files = memoryFileOps().files;
    const said: Message[] = [];
    const failing = refusing(files, "remove", FILES.pagesStale);
    const pages = await pagesToWrite(pagePortsOver(failing), FILES, PAGE_ROWS, PAGE_ROWS);
    const left = await rewritePages(pagePortsOver(failing), FILES, pages, PAGE_ROWS, (words) => {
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
      '{"page":"slices.md"}\n{"page":"slices/slice-001/sl\n{"log":"x"}\n{"page":"roadmap.md"}\n',
    );
    expect(staleIn(text)).toEqual([SLICES_PAGE, "roadmap.md"]);
    expect(staleIn(null)).toEqual([]);
  });

  it("writes a named page that isn't one, as roadmap.md, never, and drops its name", async () => {
    const files = memoryFileOps().files;
    files.set(FILES.pagesStale, '{"page":"roadmap.md"}\n');
    const { ops } = memoryFileOps(files);
    const pages = await pagesToWrite(pagePortsOver(ops), FILES, [], []);
    expect(await rewritePages(pagePortsOver(ops), FILES, pages, PAGE_ROWS, () => {})).toEqual([]);
    expect(files.has(where(pagePathSchema.parse("roadmap.md")))).toBe(false);
    expect(files.has(FILES.pagesStale)).toBe(false);
  });
});

const MESSAGE_1 = pagePathSchema.parse("sliks/messages/by-cl-vk7/msg-1.md");
const HAND_KEPT = "🐠 cl-vk7 → cl-rv1 @ Dec 20 10:00:00 UTC [msg 1]: kept by hand\n";

describe("the write check (slice-012c, Design 2)", () => {
  it("leaves a file at a page's path with no generated line as it is, says so, and names it stale", async () => {
    const files = memoryFileOps().files;
    files.set(where(MESSAGE_1), HAND_KEPT);
    const said: Message[] = [];
    const { ops } = memoryFileOps(files);
    const left = await rewritePages(pagePortsOver(ops), FILES, [MESSAGE_1], SLIK_ROWS, (words) => {
      said.push(words);
    });
    expect([left, files.get(where(MESSAGE_1))]).toEqual([[MESSAGE_1], HAND_KEPT]);
    expect(plain(said)).toEqual([
      `dalbo: ${MESSAGE_1} wasn't written: the file there has no "Rendered by dalbo" line, so it's kept by hand and left as it is; the facts are kept, and it's named in store/pages-stale.jsonl`,
    ]);
    expect(staleIn(files.get(FILES.pagesStale) ?? null)).toEqual([MESSAGE_1]);
  });

  it("writes over a page dalbo wrote, its generated line there", async () => {
    const files = memoryFileOps().files;
    files.set(where(MESSAGE_1), `old\n\n${SLIK_GENERATED}\n`);
    const { ops } = memoryFileOps(files);
    expect(await rewritePages(pagePortsOver(ops), FILES, [MESSAGE_1], SLIK_ROWS, () => {})).toEqual(
      [],
    );
    expect(files.get(where(MESSAGE_1))).toContain("[msg 1]: the parent merged in");
  });

  it.each([
    ["sliks/messages/by-cl-vk7/msg-1.md", null, true],
    ["sliks/messages/by-cl-vk7/inbox.md", `# inbox\n\n${SLIK_GENERATED}\n`, true],
    [
      "slices/slice-001/slice.md",
      "Rendered by dalbo from `x` at each write: never edited by hand.\n",
      true,
    ],
    ["sliks/messages/by-cl-vk7/to-cl-rv1.md", "- msg 1: kept by hand\n", false],
    [
      "sliks/messages/by-cl-vk7/msg-1.md",
      "a line: Rendered by dalbo from x, never edited by hand.\n",
      false,
    ],
    ["sliks/messages/by-cl-vk7/board.md", null, false],
    ["sliks/messages/by-cl-vk7/msg-007.md", null, false],
    ["roadmap.md", null, false],
  ])("lets dalbo write %s over %o: %s", (page, present, may) => {
    expect(mayWrite(pagePathSchema.parse(page), present)).toBe(may);
  });
});

const EVERY_ROW = [...PAGE_ROWS, ...SLIK_ROWS];
const MSG_6 = pagePathSchema.parse("sliks/messages/by-cl-vk7/msg-6.md");

describe("every page rendered again (slice-012c, part 8: pages render)", () => {
  it("writes each page the rows put there, then finds each current, a page with no text left out", async () => {
    const { ops, files } = memoryFileOps();
    logged(files, EVERY_ROW);
    const first = (await everyPageOver(ops, false)).pages;
    expect(new Set(first.map(({ found }) => found))).toEqual(new Set(["written"]));
    expect(first.map(({ page }) => page)).toContain(MSG_6);
    expect(first.map(({ page }) => page)).not.toContain("sliks/messages/by-cl-albo1/msg-9.md");
    expect(files.get(where(MSG_6))).toContain("[msg 6]: for the record");
    const again = (await everyPageOver(ops, false)).pages;
    expect(again.map(({ found }) => found)).toEqual(first.map(() => "current"));
  });

  it("checked, writes nothing, naming each page missing or stale", async () => {
    const { ops, files } = memoryFileOps();
    logged(files, EVERY_ROW);
    await everyPageOver(ops, false);
    files.delete(where(MSG_6));
    files.set(where(MESSAGE_1), `changed\n\n${SLIK_GENERATED}\n`);
    const before = new Map(files);
    const checked = (await everyPageOver(ops, true)).pages;
    expect(checked.filter(({ found }) => found !== "current")).toEqual([
      { page: MESSAGE_1, found: "stale" },
      { page: MSG_6, found: "missing" },
    ]);
    expect(files).toEqual(before);
  });

  it("leaves a page kept by hand, says so, finds it stale and names it so", async () => {
    const { ops, files } = memoryFileOps();
    logged(files, EVERY_ROW);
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
