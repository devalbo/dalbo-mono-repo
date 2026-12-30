import { FILES, rowsFor, storeOf, wrongIn } from "./given.ts";
import { type Mock, describe, expect, it, vi } from "vitest";
import { everyPageOver, pagesMade, renderingOver } from "#tests/helpers/madeUp.ts";
import { SHARED_LOCK } from "#src/pages/sharing.ts";
import { everyPageShared } from "#src/pages/pagesShared.ts";

/** slice-033b, Design 1: a render that lets the lock go between its turns, on a store that moved on meanwhile. */

/** A journal a newer dalbo left: its last line has a field this one doesn't know the shape of. */
const NEWER_JOURNAL = '{"rows":1}\n{"newer":true}';

/** Refused at the `turn`th hold. */
const movedAt = (turn: 1 | 2 | 3) => {
  const asked: Mock<() => Promise<void>> = vi.fn<() => Promise<void>>(() =>
    asked.mock.calls.length < turn ? Promise.resolve() : Promise.reject(new Error("moved on")),
  );
  return asked;
};

/** The hold it's refused at, and where the newer journal is before the render begins, if it is. */
type Refused = readonly [
  which: "the first hold" | "--check's" | "a turn's",
  turn: 1 | 2,
  check: boolean,
  journals: readonly (typeof FILES.journal)[],
];
const REFUSED: readonly Refused[] = [
  ["the first hold", 1, false, [FILES.journal]],
  ["--check's", 1, true, [FILES.journal]],
  ["a turn's", 2, false, []],
];

describe("a store that moved on while the lock was free (case 8)", () => {
  it.each(REFUSED)(
    "is refused at %s, no page written and the journal still there",
    async (_which, turn, check, journals) => {
      // Arrange
      const { ops, files } = storeOf(rowsFor(2, 1), "none");
      for (const journal of journals) files.set(journal, NEWER_JOURNAL);
      const { ports } = renderingOver(ops, {
        sharing: SHARED_LOCK,
        stillCurrent: movedAt(turn),
        whileFree: () => {
          files.set(FILES.journal, NEWER_JOURNAL);
        },
      });

      // Act, Assert
      await expect(everyPageShared(ports, FILES, check)).rejects.toThrow("moved on");
      expect(files.get(FILES.journal)).toBe(NEWER_JOURNAL);
      expect([...files.keys()].filter((path) => path.endsWith(".md"))).toStrictEqual([]);
    },
  );

  it("keeps the pages it wrote before, whole", async () => {
    // Arrange
    const rows = rowsFor(2, 1);
    const { ops, files } = storeOf(rows, "none");

    // Act, Assert
    await expect(everyPageOver(ops, false, { stillCurrent: movedAt(3) })).rejects.toThrow(
      "moved on",
    );
    expect(wrongIn(files, rows)).toStrictEqual(
      pagesMade(rows)
        .slice(1)
        .map(({ page }) => page),
    );
  });
});
