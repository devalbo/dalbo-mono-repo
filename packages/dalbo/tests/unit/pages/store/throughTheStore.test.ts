import { formatMessage, type Message } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import {
  jsonPathSchema,
  jsonFilesAt,
  type PagePath,
  pagePathSchema,
  rewritePages,
  staleIn,
} from "dalbo-store-json";
import { sliceIdSchema, agentSchema } from "dalbo-facts";
import { SLICES_PAGE, slicePageOf } from "#src/pages/paths.ts";
import { CONFIG_FILE } from "#src/workspace/config.contract.ts";
import { HOLDING_PAGES, JSON_ROOT, memoryFileOps, logged } from "dalbo-store-json/shared-test";
import { jsonStorage, pagePortsOver } from "#tests/helpers/jsonStores.ts";
import { PAGE_ROWS } from "#tests/helpers/pages/pageRows.ts";
import { everyPageOver } from "#tests/helpers/pages/rendering.ts";
import { sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { SLIK_ROWS } from "#tests/unit/pages/slikFixture.ts";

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
    const ports = pagePortsOver(ops, (words) => {
      said.push(words);
    });
    const left = await rewritePages(ports, FILES, {
      holding: HOLDING_PAGES,
      pages: [MESSAGE_1],
      rows: SLIK_ROWS,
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
  it("gives no slik page with messagePages off", async () => {
    // Arrange
    const storage = jsonStorage();
    logged(storage.files, EVERY_ROW);
    storage.files.set(
      jsonPathSchema.parse(`${JSON_ROOT}/${CONFIG_FILE}`),
      '{ "featureFlags": { "messagePages": false } }',
    );
    const store = await storage.open(AUTHOR);

    // Act
    const pages = await store.staging((staged) => Promise.resolve(staged.pages));

    // Assert
    expect(pages.filter((page) => page.startsWith("sliks/"))).toEqual([]);
    expect(pages).toContain("slices.md");
  });
});
