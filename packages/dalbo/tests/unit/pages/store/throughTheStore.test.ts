import { formatMessage, type Message } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { jsonPathSchema } from "../../../../src/facts/json/fileOps.ts";
import { jsonFilesAt } from "../../../../src/facts/json/jsonFiles.ts";
import { type PagePath, pagePathSchema } from "../../../../src/facts/json/pages/pagesOfRows.ts";
import { rewritePages, staleIn } from "../../../../src/facts/json/pages/pagesWritten.ts";
import { sliceIdSchema } from "../../../../src/facts/kinds/brands.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import { SLICES_PAGE, slicePageOf } from "../../../../src/pages/paths.ts";
import { FLAGS_FILE } from "../../../../src/workspace/workspaceConfig.ts";
import { JSON_ROOT } from "../../../helpers/json/jsonStores.ts";
import { memoryFileOps } from "../../../helpers/json/memoryFileOps.ts";
import { logged } from "../../../helpers/json/rendering.ts";
import { jsonStorage, pagePortsOver } from "../../../helpers/jsonStores.ts";
import { PAGE_ROWS } from "../../../helpers/pages/pageRows.ts";
import { everyPageOver } from "../../../helpers/pages/rendering.ts";
import { sliceAddedFact, stateSetFact } from "../../../helpers/sliceFacts.ts";
import { SLIK_ROWS } from "../slikFixture.ts";

/** dalbo's own pages, through the JSON store it gives them to (slice-031b): the store's own tests use made-up ones. */

const AUTHOR = agentSchema.parse("cl-vk7");
const FILES = jsonFilesAt(JSON_ROOT);
const SLICE_001 = slicePageOf(sliceIdSchema.parse("slice-001"));
const where = (page: PagePath) => jsonPathSchema.parse(`${JSON_ROOT}/${page}`);
const plain = (said: readonly Message[]) =>
  said.map((words) => formatMessage(words, { quotes: false }));
const MESSAGE_1 = pagePathSchema.parse("sliks/messages/by-cl-vk7/msg-1.md");
const MSG_6 = pagePathSchema.parse("sliks/messages/by-cl-vk7/msg-6.md");
const HAND_KEPT = "🐠 cl-vk7 → cl-rv1 @ Dec 20 10:00:00 UTC [msg 1]: kept by hand\n";
const EVERY_ROW = [...PAGE_ROWS, ...SLIK_ROWS];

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
});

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
});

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
});

describe("what a staging leaves, and what it says", () => {
  it("gives no slik page with sliksPages off", async () => {
    const storage = jsonStorage();
    logged(storage.files, EVERY_ROW);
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
