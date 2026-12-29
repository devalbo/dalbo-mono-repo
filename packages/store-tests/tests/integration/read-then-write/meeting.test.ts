import { addNumbered, ALONE, BEGINNINGS, namesIn } from "#tests/helpers/readThenWrite/numbered.ts";
import { REAL_STORES, staged } from "#tests/helpers/readThenWrite/stage.ts";
import { DONE } from "#tests/helpers/readThenWrite/told.ts";
import { describe, expect, it, vi } from "vitest";
import type { ShownWords } from "dalbo-brands";
import { TEN_SECONDS } from "dalbo-facts";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";

/** Two commands on one store, each reading with no lock and holding it only to write (slice-033c, Designs 2, 4 and 6). */

// Its tests start another dalbo.
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const ROUNDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

describe.each(REAL_STORES)("%s: what came once it had read, and before it had the lock", (kind) => {
  it.each(BEGINNINGS)(
    "is what it decides by, begun %s, so no number is given twice",
    { tags: ["test-id:I-MEETING-01", "guarantee:store/one-writer-at-a-time", "also-in:STORE-04"] },
    async (begins) => {
      // Arrange
      await using stage = await staged(kind);
      const other = await stage.other(TEN_SECONDS);
      const said: ShownWords[] = [];

      // Act
      const { answer } = await addNumbered(stage.store, {
        ...ALONE,
        begins,
        beforeTheLock: async () => {
          const how = await other.does("add");
          said.push(how);
        },
      });
      const names = await namesIn(stage.store);

      // Assert
      expect(said).toStrictEqual([DONE]);
      expect(answer).toStrictEqual({ before: 0, decidedBy: 1 });
      expect(names).toStrictEqual(["number 1", "number 2"]);
    },
  );
});

describe.each(REAL_STORES)(
  "%s: what came with an old date once it had read, and before it had the lock",
  (kind) => {
    it(
      "is what it decides by though its date is old, as an imported row's is",
      { tags: ["test-id:I-MEETING-02", "guarantee:store/one-writer-at-a-time"] },
      async () => {
        // Arrange
        await using stage = await staged(kind);
        const other = await stage.other(TEN_SECONDS);
        await addNumbered(stage.store, ALONE);

        // Act
        const { answer } = await addNumbered(stage.store, {
          ...ALONE,
          beforeTheLock: async () => {
            await other.does("keep");
          },
        });

        // Assert
        expect(answer).toStrictEqual({ before: 1, decidedBy: 2 });
      },
    );
  },
);

describe.each(REAL_STORES)("%s: two dalbos writing at once", (kind) => {
  it(
    "give each of twenty slices a number of its own",
    { tags: ["test-id:I-MEETING-03", "guarantee:store/one-writer-at-a-time"] },
    async () => {
      // Arrange
      await using stage = await staged(kind);
      const other = await stage.other(TEN_SECONDS);
      const said: ShownWords[] = [];

      // Act
      for (const round of ROUNDS) {
        const { ended } = await other.begin("add");
        await addNumbered(stage.store, ALONE);
        const how = await ended;
        said[round - 1] = how;
      }
      const names = await namesIn(stage.store);

      // Assert
      expect(said).toStrictEqual(ROUNDS.map(() => DONE));
      expect(names).toHaveLength(ROUNDS.length * 2);
      expect(new Set(names).size).toBe(names.length);
    },
  );
});
