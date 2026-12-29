import { type PagePath, pagePathSchema, type PagesFound } from "dalbo-store-interface";
import { formatMessage, type Message } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { jsonPathSchema, jsonFilesAt, rewritePages, staleIn } from "dalbo-store-json";
import { HOLDING_PAGES, JSON_ROOT, memoryFileOps, logged } from "dalbo-store-json/shared-test";
import { pagePortsOver } from "#tests/helpers/jsonStores.ts";
import { PAGE_ROWS } from "#tests/helpers/pages/pageRows.ts";
import { everyPageOver } from "#tests/helpers/pages/rendering.ts";
import { SLIK_ROWS } from "#tests/unit/pages/slikFixture.ts";

/** dalbo's own pages written again by the JSON store (slices 012c, 031b): what's left as it is, and what's current. */

const FILES = jsonFilesAt(JSON_ROOT);
const where = (page: PagePath) => jsonPathSchema.parse(`${JSON_ROOT}/${page}`);
const plain = (said: readonly Message[]) =>
  said.map((words) => formatMessage(words, { quotes: false }));
const MESSAGE_1 = pagePathSchema.parse("sliks/messages/by-cl-vk7/msg-1.md");
const MSG_6 = pagePathSchema.parse("sliks/messages/by-cl-vk7/msg-6.md");
const HAND_KEPT = "🐠 cl-vk7 → cl-rv1 @ Dec 20 10:00:00 UTC [msg 1]: kept by hand\n";
const EVERY_ROW = [...PAGE_ROWS, ...SLIK_ROWS];

/** The pages named stale in these files. */
const staleNow = (files: ReturnType<typeof memoryFileOps>["files"]) =>
  staleIn(files.get(FILES.pagesStale) ?? null);

describe("the write check (slice-012c, Design 2)", () => {
  it("leaves a file at a page's path with no generated line as it is, says so, and names it stale", async () => {
    // Arrange
    const { files } = memoryFileOps();
    files.set(where(MESSAGE_1), HAND_KEPT);
    const said: Message[] = [];
    const { ops } = memoryFileOps(files);
    const ports = pagePortsOver(ops, (words) => {
      said.push(words);
    });

    // Act
    const left = await rewritePages(ports, FILES, {
      holding: HOLDING_PAGES,
      pages: [MESSAGE_1],
      rows: SLIK_ROWS,
    });

    // Assert
    expect([left, files.get(where(MESSAGE_1))]).toEqual([[MESSAGE_1], HAND_KEPT]);
    expect(plain(said)).toEqual([
      `dalbo: ${MESSAGE_1} wasn't written: the file there has no "Rendered by dalbo" line, so it's kept by hand and left as it is; the facts are kept, and it's named in store/pages-stale.jsonl`,
    ]);
    expect(staleNow(files)).toEqual([MESSAGE_1]);
  });
});

describe("every page rendered again (slice-012c, part 8: pages render)", () => {
  it("writes each page the rows put there, then finds each current, a page with no text left out", async () => {
    // Arrange
    const { ops, files } = memoryFileOps();
    logged(files, EVERY_ROW);

    // Act
    const first = (await everyPageOver(ops, false)).pages;

    // Assert
    expect(new Set(first.map(({ found }) => found))).toEqual(
      new Set<PagesFound["pages"][number]["found"]>(["written"]),
    );
    expect(first.map(({ page }) => page)).toContain(MSG_6);
    expect(first.map(({ page }) => page)).not.toContain("sliks/messages/by-cl-albo1/msg-9.md");
    expect(files.get(where(MSG_6))).toContain("[msg 6]: for the record");

    // Act
    const again = (await everyPageOver(ops, false)).pages;

    // Assert
    expect(again.map(({ found }) => found)).toEqual(first.map(() => "current"));
  });
});
