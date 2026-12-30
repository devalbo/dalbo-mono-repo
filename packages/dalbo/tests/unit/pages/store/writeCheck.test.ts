import { type PagePath, pagePathSchema } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { fileTextSchema } from "dalbo-facts";
import { jsonPathSchema, jsonFilesAt, rewritePages } from "dalbo-store-json";
import { pagePortsOver } from "#tests/helpers/jsonStores.ts";
import { HOLDING_PAGES, JSON_ROOT, memoryFileOps } from "dalbo-store-json/shared-test";
import { mayWrite } from "#src/pages/kinds.ts";
import { SLIK_GENERATED } from "#src/pages/templates/sliks.ts";
import { SLIK_ROWS } from "#tests/unit/pages/slikFixture.ts";

/** What dalbo may write over, of its own pages (slice-012c, Design 2). */

const FILES = jsonFilesAt(JSON_ROOT);
const where = (page: PagePath) => jsonPathSchema.parse(`${JSON_ROOT}/${page}`);
const MESSAGE_1 = pagePathSchema.parse("sliks/messages/by-cl-vk7/msg-1.md");

describe("the write check (slice-012c, Design 2)", () => {
  it("writes over a page dalbo wrote, its generated line there", async () => {
    // Arrange
    const { files } = memoryFileOps(new Map(), new Set());
    files.set(where(MESSAGE_1), `old\n\n${SLIK_GENERATED}\n`);
    const { ops } = memoryFileOps(files, new Set());
    const rewriting = { holding: HOLDING_PAGES, pages: [MESSAGE_1], rows: SLIK_ROWS };

    // Act, Assert
    await expect(rewritePages(pagePortsOver(ops), FILES, rewriting)).resolves.toStrictEqual([]);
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
    // Arrange
    const there = fileTextSchema.nullable().parse(present);

    // Act, Assert
    expect(mayWrite(pagePathSchema.parse(page), there)).toBe(may);
  });
});
