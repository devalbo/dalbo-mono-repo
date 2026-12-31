import { describe, expect, it } from "vitest";
import { sliceIdSchema, agentSchema } from "dalbo-facts";
import { sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { jsonPathSchema, jsonFilesAt } from "dalbo-store-json";
import { JSON_ROOT, logged } from "dalbo-store-json/shared-test";
import { SLICES_PAGE, slicePageOf } from "#src/pages/paths.ts";
import { CONFIG_FILE } from "#src/workspace/config.contract.ts";
import { jsonStorage } from "#tests/helpers/jsonStores.ts";
import { PAGE_ROWS } from "#tests/helpers/pages/pageRows.ts";
import { SLIK_ROWS } from "#tests/unit/pages/slikFixture.ts";

/** dalbo's own pages, through the JSON store it gives them to (slice-031b): the store's own tests use made-up ones. */

const AUTHOR = agentSchema.parse("cl-vk7");
const FILES = jsonFilesAt(JSON_ROOT);
const SLICE_001 = slicePageOf(sliceIdSchema.parse("slice-001"));
const where = (page: typeof SLICES_PAGE) => jsonPathSchema.parse(`${JSON_ROOT}/${page}`);
const EVERY_ROW = [...PAGE_ROWS, ...SLIK_ROWS];

describe("a write's pages (Design 7)", () => {
  it("are written after its facts, its slice's and slices.md, and nothing is left stale", async () => {
    // Arrange
    const storage = jsonStorage();

    // Act
    const opened = await storage.open(AUTHOR);
    await opened.write([sliceAddedFact({}), stateSetFact({})]);

    // Assert
    expect(storage.files.get(where(SLICE_001))).toContain("- **State:** building");
    expect(storage.files.get(where(SLICES_PAGE))).toContain(
      "[slice-001](slices/slice-001/slice.md)",
    );
    expect(storage.files.has(FILES.pagesStale)).toBe(false);
    expect(storage.said).toStrictEqual([]);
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
    expect(pages.filter((page) => page.startsWith("sliks/"))).toStrictEqual([]);
    expect(pages).toContain("slices.md");
  });
});
