import {
  AGENT_A,
  AGENT_B,
  FIRST,
  LATER,
  NOTHING_UNDONE,
  SECOND,
  two,
  undoneIn,
} from "#tests/helpers/afterTheLock.ts";
import { describe, expect, it } from "vitest";
import { idOf } from "dalbo-facts/shared-test";
import { goneRowSchema } from "dalbo-store-interface";
import { type Becoming, migratedBy } from "#tests/helpers/migrated.ts";

/** A migration that rewrites rows, killed, and the pages they're on (slice-033c, V29; Design 13a). */

/** The first slice's row made the second's: another row, on the same page. */
const becoming: Becoming = (rows) => ({
  gone: rows
    .filter(({ id }) => id === idOf(FIRST, AGENT_B))
    .map(({ type, id }) => goneRowSchema.parse({ type, id })),
  rows: [{ fact: SECOND, id: idOf(SECOND, AGENT_A), author: AGENT_A }],
});

describe("a migration killed after each of its file operations", () => {
  it("has every page as the rows are after the next write, which is of another page", async () => {
    // Arrange
    const whole = await two([FIRST]);
    const from = whole.one.files.done.length;
    const gone = await migratedBy(whole.one.files, becoming);
    const places = whole.one.files.done.slice(from);
    expect(gone).toHaveLength(1);

    for (const place of places.keys()) {
      const { storage, one, other } = await two([FIRST]);
      one.files.stopAfter(place);

      // Act
      await Promise.allSettled([migratedBy(one.files, becoming)]);
      await other.store.write([LATER]);
      const undone = await undoneIn(storage);

      // Assert
      expect(undone, `killed after ${String(place)}`).toStrictEqual(NOTHING_UNDONE);
    }
  });

  it("has them too where it was killed once all its rows were in", async () => {
    // Arrange
    const { storage, one, other } = await two([FIRST]);

    // Act
    await migratedBy(one.files, becoming);
    await other.store.write([LATER]);

    // Assert
    await expect(undoneIn(storage)).resolves.toStrictEqual(NOTHING_UNDONE);
  });
});
