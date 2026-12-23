import { describe, expect, it } from "vitest";
import { jsonPathSchema } from "../../../../src/facts/json/fileOps.ts";
import { jsonFilesAt } from "../../../../src/facts/json/jsonFiles.ts";
import { type PagePath, pagePathSchema } from "../../../../src/facts/json/pages/pagesOfRows.ts";
import { rewritePages } from "../../../../src/facts/json/pages/pagesWritten.ts";
import { pagePortsOver } from "../../../helpers/jsonStores.ts";
import { JSON_ROOT } from "../../../helpers/json/jsonStores.ts";
import { memoryFileOps } from "../../../helpers/json/memoryFileOps.ts";
import { mayWrite } from "../../../../src/pages/kinds.ts";
import { SLIK_GENERATED } from "../../../../src/pages/templates/sliks.ts";
import { SLIK_ROWS } from "../slikFixture.ts";

/** What dalbo may write over, of its own pages (slice-012c, Design 2). */

const FILES = jsonFilesAt(JSON_ROOT);
const where = (page: PagePath) => jsonPathSchema.parse(`${JSON_ROOT}/${page}`);
const MESSAGE_1 = pagePathSchema.parse("sliks/messages/by-cl-vk7/msg-1.md");

describe("the write check (slice-012c, Design 2)", () => {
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
