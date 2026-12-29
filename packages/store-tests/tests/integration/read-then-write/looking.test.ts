import { addNumbered, ALONE, BEGINNINGS } from "#tests/helpers/readThenWrite/numbered.ts";
import { counted, DONE, LOCKED, NONE, ONE, type Told } from "#tests/helpers/readThenWrite/told.ts";
import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { SHORT, REAL_STORES, staged } from "#tests/helpers/readThenWrite/stage.ts";
import { type ShownWords, shownWords } from "dalbo-brands";
import { TEN_SECONDS } from "dalbo-facts";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";

/** A command that reads: what it waits for, and whom it holds up (slice-033c, Designs 2, 3 and 10). */

// Its tests start another dalbo.
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/** A command that has no need of the lock, and what it comes to beside one that has it. */
interface NeedsNoLock {
  readonly does: Told;
  readonly what: ShownWords;
  readonly came: ShownWords;
}
const NEED_NO_LOCK: readonly NeedsNoLock[] = [
  { does: "read", what: shownWords("one that only reads"), came: counted(NONE) },
  { does: "nothing-to-write", what: shownWords("one that finds nothing to write"), came: DONE },
];

describe.each(REAL_STORES)("%s: while another dalbo holds the store to write", (kind) => {
  it.each(NEED_NO_LOCK)(
    "$what is done at once",
    { tags: ["test-id:I-LOOKING-01"] },
    async ({ does, came }) => {
      // Arrange
      await using stage = await staged(kind);
      const other = await stage.other(SHORT);
      const said: ShownWords[] = [];

      // Act
      await addNumbered(stage.store, {
        ...ALONE,
        underTheLock: async () => {
          const how = await other.does(does);
          said.push(how);
        },
      });

      // Assert
      expect(said).toStrictEqual([came]);
    },
  );
});

describe.each(REAL_STORES)("%s: while another dalbo has a write under way", (kind) => {
  it(
    "one that tells what's new waits for the write, has it, and past its wait is refused",
    { tags: ["test-id:I-LOOKING-02", "guarantee:store/waits-then-says"] },
    async () => {
      // Arrange
      await using stage = await staged(kind);
      const impatient = await stage.other(SHORT);
      const patient = await stage.other(TEN_SECONDS);
      const waiting: Promise<ShownWords>[] = [];
      const said: ShownWords[] = [];

      // Act
      await addNumbered(stage.store, {
        ...ALONE,
        underTheLock: async () => {
          const how = await impatient.does("look");
          said.push(how);
          const { ended } = await patient.begin("look");
          waiting.push(ended);
        },
      });
      const after = await Promise.all(waiting);

      // Assert
      expect(said).toStrictEqual([LOCKED]);
      expect(after).toStrictEqual([counted(ONE)]);
    },
  );
});

describe.each(REAL_STORES)("%s: what has to be read first", (kind) => {
  it.each(BEGINNINGS)(
    "is read before the rows, begun %s, so a file's row is there",
    { tags: ["test-id:I-LOOKING-03"] },
    async (begins) => {
      // Arrange
      await using stage = await staged(kind);
      const other = await stage.other(TEN_SECONDS);

      // Act
      const { rows, first } = await stage.store.readOnly({
        begins,
        first: () => other.does("add"),
        kinds: ["sliceAdded"],
      });

      // Assert
      expect(first).toBe(DONE);
      expect(rows.list("sliceAdded")).toHaveLength(1);
      expectTypeOf(rows.list).parameter(0).toEqualTypeOf<"sliceAdded">();
    },
  );
});
