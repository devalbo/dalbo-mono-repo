import { agentSchema, FACT_TYPES } from "dalbo-facts";
import { factOf, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import type { PageMade, PageRow } from "dalbo-store-interface";
import { jsonPathSchema } from "dalbo-store-json";
import { JSON_ROOT } from "dalbo-store-json/shared-test";
import { describe, expect, it } from "vitest";
import { PAGES } from "#src/pages/pagesMade.ts";
import { type Trio, trioOf } from "#tests/helpers/sets/trio.ts";

/** What a page says is made from facts, whichever store they're from; only keeping it as a file is the JSON store's (slice-062c, Design 3). */

/** Every row SQLite holds, as a page is made from them: no other store asked. */
const rowsOf = async ({ sqlite }: Pick<Trio, "sqlite">): Promise<readonly PageRow[]> => {
  const each = await Promise.all(
    FACT_TYPES.map(async (type) => {
      const rows = await sqlite.list(type);
      return rows.map((row): PageRow => ({ ...row, type }));
    }),
  );
  return each.flat();
};

/** The same pages, as the JSON store keeps them. */
const kept = ({ storage }: Trio, made: readonly PageMade[]) =>
  made.map(({ page }) => ({
    page,
    text: storage.files.get(jsonPathSchema.parse(`${JSON_ROOT}/${page}`)),
  }));

describe("a page's text", () => {
  it("is the same made from SQLite's rows alone as in the file the JSON store keeps", async () => {
    // Arrange
    const trio = await trioOf();
    const message = factOf("slikWritten", { writtenByAgent: agentSchema.parse("cl-vk7") });
    await trio.parity.write([sliceAddedFact({}), stateSetFact({}), message]);
    const rows = await rowsOf(trio);

    // Act
    const made = PAGES.of(rows).made();

    // Assert
    expect(made.map(({ page }) => page)).toContain("slices/slice-001/slice.md");
    expect(made.some(({ page }) => page.startsWith("sliks/"))).toBe(true);
    expect(kept(trio, made)).toStrictEqual(made);
  });
});
