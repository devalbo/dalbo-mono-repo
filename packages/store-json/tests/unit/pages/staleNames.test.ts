import { describe, expect, it } from "vitest";
import { jsonFilesAt } from "../../../src/jsonFiles.ts";
import { staleSettled } from "../../../src/pages/pagesShared.ts";
import { staleIn } from "../../../src/pages/pagesWritten.ts";
import { pagePathSchema } from "../../../src/pages/pagesOfRows.ts";
import { HOLDING_PAGES, JSON_ROOT } from "../../../shared-test/jsonStores.ts";
import { memoryFileOps } from "../../../shared-test/memoryFileOps.ts";

/** slice-033b: the stale list settled by a render that let writes in, so a name it didn't see stays. */

const FILES = jsonFilesAt(JSON_ROOT);
const [A, B, C] = ["slices/slice-001/slice.md", "slices/slice-002/slice.md", "slices.md"].map(
  (page) => pagePathSchema.parse(page),
);
const pages = (...of: readonly (typeof A)[]) => of.filter((page) => page !== undefined);

/** The list after settling, and what was done to its file. */
const settled = async (
  before: ReturnType<typeof pages>,
  written: ReturnType<typeof pages>,
  refused: ReturnType<typeof pages>,
) => {
  const { ops, files, done } = memoryFileOps();
  if (before.length > 0) {
    files.set(FILES.pagesStale, before.map((page) => `{"page":"${page}"}\n`).join(""));
  }
  await staleSettled(ops, FILES, { holding: HOLDING_PAGES, written, refused });
  return {
    names: staleIn(files.get(FILES.pagesStale) ?? null),
    writes: done.filter((each) => !each.startsWith("read")).length,
  };
};

describe("the stale list, settled", () => {
  it("loses the pages written and gains those refused, every other name kept", async () => {
    // Act, Assert
    expect(await settled(pages(A, C), pages(A), pages(B))).toEqual({
      names: pages(C, B),
      writes: 2,
    });
  });

  it("is removed once no name is left", async () => {
    // Act, Assert
    expect(await settled(pages(A), pages(A), [])).toEqual({ names: [], writes: 2 });
  });

  it("isn't written when nothing changes: a page written that had no name, one refused that has", async () => {
    // Act, Assert
    expect(await settled(pages(B), pages(A), pages(B))).toEqual({ names: pages(B), writes: 0 });
    expect(await settled([], pages(A), [])).toEqual({ names: [], writes: 0 });
  });
});
