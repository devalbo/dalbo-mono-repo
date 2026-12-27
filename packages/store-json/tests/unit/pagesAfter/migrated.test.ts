import {
  AGENT_A,
  AGENT_B,
  type Dalbo,
  FILES,
  FIRST,
  LATER,
  NOTHING_UNDONE,
  SECOND,
  two,
  undoneIn,
} from "#tests/helpers/afterTheLock.ts";
import { describe, expect, it } from "vitest";
import { idOf } from "dalbo-facts/shared-test";
import { leavingEvery } from "#src/pages/leftToPage.ts";
import type { OldRowsRewriter } from "#src/given.ts";
import { rewriteJson } from "#src/jsonRewrite.ts";

/** A migration that rewrites rows, killed, and the pages they're on (slice-033c, V29; Design 13a). */

/** The first slice's row made the second's: another row, on the same page. */
const BY: OldRowsRewriter = {
  whyNot: () => null,
  rewrite: (rows) => {
    const gone = rows.filter(({ id }) => id === idOf(FIRST, AGENT_B)).map(({ id }) => id);
    const written = [{ fact: SECOND, id: idOf(SECOND, AGENT_A), author: AGENT_A }];
    return Promise.resolve({ gone, written, ids: new Map() });
  },
};

/** As dalbo runs one: it's the caller that leaves every page to be written (`rewriteJson` is given what does). */
const migrate = ({ files: { ops } }: Pick<Dalbo, "files">): ReturnType<typeof rewriteJson> =>
  rewriteJson(ops, FILES, leavingEvery(ops, FILES, BY));

describe("a migration killed after each of its file operations", () => {
  it("has every page as the rows are after the next write, which is of another page", async () => {
    // Arrange
    const whole = await two([FIRST]);
    const from = whole.one.files.done.length;
    const { gone } = await migrate(whole.one);
    const places = whole.one.files.done.slice(from);
    expect(gone).toHaveLength(1);

    for (const place of places.keys()) {
      const { storage, one, other } = await two([FIRST]);
      one.files.stopAfter(place);

      // Act
      await Promise.allSettled([migrate(one)]);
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
    await migrate(one);
    await other.store.write([LATER]);

    // Assert
    await expect(undoneIn(storage)).resolves.toStrictEqual(NOTHING_UNDONE);
  });
});
