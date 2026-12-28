import { FILES, afterTwo, rowsFor, storeOf, writes, wrongIn } from "./given.ts";
import { type Mock, describe, expect, it, vi } from "vitest";
import { everyPageShared } from "#src/pages/pagesShared.ts";
import { renderSharingSchema } from "#src/pages/sharing.ts";
import { renderingOver } from "#tests/helpers/madeUp.ts";
import { staleIn } from "#src/pages/pagesWritten.ts";

/** slice-033b, Design 1: a render that lets the lock go between its turns, and what a write can do meanwhile. */

/** The pages the stale list names. */
const staleNames = (files: ReturnType<typeof storeOf>["files"]) =>
  staleIn(files.get(FILES.pagesStale) ?? null);

describe("a write while a render has let the lock go", () => {
  it("gets in before the render ends, and its page is the newer (case 2)", async () => {
    // Arrange
    const all = rowsFor(2, 3);
    const [rows, late] = [all.slice(0, -1), all.slice(-1)];
    const { ops, files } = storeOf(rows, "none");
    const { ports } = renderingOver(ops, {
      whileFree: afterTwo(() => {
        writes(files, rows, late);
      }),
    });

    // Act
    const { pages } = await everyPageShared(ports, FILES, false);

    // Assert
    expect(wrongIn(files, all)).toEqual([]);
    expect(pages.filter(({ found }) => found === "current")).toHaveLength(1);
    expect(pages).toHaveLength(6);
  });
});

describe("writes at every turn of a render, or a write that stops", () => {
  it("every time the lock is free, still ends: the third empty turn makes them held (case 4)", async () => {
    // Arrange
    const all = rowsFor(1, 40);
    const rows = all.slice(0, 2);
    const { ops, files } = storeOf(rows, "none");
    const lockFree: Mock<() => void> = vi.fn<() => void>(() => {
      const next = 1 + lockFree.mock.calls.length;
      writes(files, all.slice(0, next), all.slice(next, next + 1));
    });
    const { ports, taken } = renderingOver(ops, {
      sharing: renderSharingSchema.parse({ holdAtMost: 0, pause: 30 }),
      whileFree: lockFree,
    });

    // Act
    await everyPageShared(ports, FILES, false);

    // Assert
    // Read; two turns that find the logs changed; the third writes one held: then the same for the second page.
    expect(taken()).toBe(7);
    expect(wrongIn(files, all.slice(0, 2 + lockFree.mock.calls.length))).toStrictEqual([]);
  });

  it("that names a page stale and stops: the name isn't lost, though the render settles its own", async () => {
    // Arrange
    const { ops, files } = storeOf(rowsFor(2, 2), "none");
    const { ports } = renderingOver(ops, {
      whileFree: afterTwo(() => {
        files.set(FILES.pagesStale, `{"page":"slices/slice-009/slice.md"}\n`);
      }),
    });

    // Act
    await everyPageShared(ports, FILES, false);

    // Assert
    expect(staleNames(files)).toStrictEqual(["slices/slice-009/slice.md"]);
  });
});

describe("a render only looking", () => {
  it("lets the lock go before it compares, so a write just after isn't called stale (case 6)", async () => {
    // Arrange
    const all = rowsFor(1, 3);
    const [rows, late] = [all.slice(0, -1), all.slice(-1)];
    const { ops, files } = storeOf(rows, "right");
    const { ports, taken } = renderingOver(ops);

    // Act
    const found = await everyPageShared(
      {
        ...ports,
        locking: async (body) => {
          const done = await ports.locking(body);
          writes(files, rows, late);
          return done;
        },
      },
      FILES,
      true,
    );

    // Assert
    expect(found.pages.map((each) => each.found)).toEqual(["current", "current"]);
    expect(taken()).toBe(1);
  });
});
