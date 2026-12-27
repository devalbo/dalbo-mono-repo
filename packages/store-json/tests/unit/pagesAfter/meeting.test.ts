import {
  type Dalbo,
  FIRST,
  isKnown,
  LATER,
  meetAt,
  namesIn,
  NOTHING_UNDONE,
  placesOf,
  SECOND,
  two,
  undoneIn,
} from "#tests/helpers/afterTheLock.ts";
import { describe, expect, it } from "vitest";
import { sliceAddedFact } from "dalbo-facts/shared-test";

/** Two writes of one page, the second begun at each file operation of the first (slice-033c, Design 13a). */

const THIRD = sliceAddedFact({ sliceId: "slice-001", sliceName: "the third" });

/** One that's kept. */
const kept = async ({ store }: Dalbo): Promise<void> => {
  await store.write([THIRD]);
};
/** One that's undone, as where another store refuses it. */
const undone = async ({ store }: Dalbo): Promise<void> => {
  await store.locking(async (hold) => {
    const { undo } = await store.writeHeld([THIRD], hold);
    await undo();
  });
};

describe("a write that meets another of its page at each of its file operations", () => {
  it.each([
    { how: "kept", begin: kept },
    { how: "undone", begin: undone },
  ])(
    "one that's $how: no page is older than the rows with nothing left to say so",
    async ({ begin }) => {
      // Arrange
      const { all } = await placesOf([FIRST], [SECOND]);

      for (const place of all) {
        const { storage, one, other } = await two([FIRST]);
        const begun: Promise<void>[] = [];
        meetAt(one.files, place, () => {
          begun.push(begin(other));
        });

        // Act
        await one.store.write([SECOND]);
        await Promise.allSettled(begun);
        const known = await isKnown(storage);
        const names = await namesIn(one);
        await other.store.write([LATER]);
        const after = await undoneIn(storage);

        // Assert
        expect({ begun: begun.length, known, after }, `met at ${String(place)}`).toStrictEqual({
          begun: 1,
          known: true,
          after: NOTHING_UNDONE,
        });
        expect(names).toContain("the second");
      }
    },
  );
});
