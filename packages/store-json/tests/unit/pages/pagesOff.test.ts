import { MADE_UP, MESSAGE_1, SLICE_001 } from "#tests/helpers/madeUp.ts";
import {
  at,
  AUTHOR,
  FIRST,
  holding,
  holdingNoMessagePages,
  LATE_FACT,
  LATE_PAGE,
  nameStale,
  PATHS,
} from "#tests/helpers/rowsHeld.ts";
import { describe, expect, it } from "vitest";
import { staleNamesIn } from "#shared-test/index.ts";

/** slice-033b: the pages a store leaves be: a message's where they're off, and one kept by hand. */

describe("the pages with `messagePages` off", () => {
  it("are those of no message, rendered, staged and written", async () => {
    // Arrange
    const storage = holdingNoMessagePages();
    const store = await storage.open(AUTHOR);
    const shown = PATHS.filter((page) => !MADE_UP.flagged(page));

    // Assert
    expect(shown.length).toBeLessThan(PATHS.length);

    // Act, Assert
    await expect(store.staging(({ pages }) => Promise.resolve(pages))).resolves.toStrictEqual(
      shown,
    );

    // Act
    await store.everyPage(false);

    // Assert
    expect(PATHS.filter((page) => storage.files.has(at(page)))).toStrictEqual(shown);
  });

  it("leave a message's page named stale to the render that has them on", async () => {
    // Arrange
    const storage = holdingNoMessagePages();
    nameStale(storage, MESSAGE_1);
    const store = await storage.open(AUTHOR);

    // Act
    await store.write([LATE_FACT]);

    // Assert
    expect([storage.files.has(at(LATE_PAGE)), storage.files.has(at(MESSAGE_1))]).toStrictEqual([
      true,
      false,
    ]);
  });
});

describe("a page kept by hand", () => {
  it("leaves a page kept by hand, said once though the render said it too, and named stale", async () => {
    // Arrange
    const storage = holding();
    storage.files.set(at(FIRST), "kept by hand\n");
    const store = await storage.open(AUTHOR);

    // Act
    await store.everyPage(false);

    // Assert
    expect(storage.said).toHaveLength(1);

    // Act
    await store.staging(() => Promise.resolve());

    // Assert
    expect(storage.said).toHaveLength(1);
    expect(storage.files.get(at(FIRST))).toBe("kept by hand\n");
    expect(staleNamesIn(storage)).toStrictEqual([FIRST]);
  });

  it("is told of those staged, and no other", async () => {
    // Arrange
    const storage = holding();
    storage.files.set(at(SLICE_001), "written by hand");
    const store = await storage.open(AUTHOR);

    // Act, Assert
    await expect(store.staging(({ keptAmong }) => keptAmong(PATHS))).resolves.toStrictEqual([
      SLICE_001,
    ]);
  });
});
