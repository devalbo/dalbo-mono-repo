import { addNumbered, ALONE, numbered } from "#tests/helpers/readThenWrite/numbered.ts";
import { type Counts, countOf, NONE } from "#tests/helpers/readThenWrite/told.ts";
import { describe, expect, it } from "vitest";
import { refusingInMemory } from "#tests/helpers/readThenWrite/combined.ts";
import { sliceAddedFact } from "dalbo-facts/shared-test";

/** A look while Evolu refuses a write the JSON store has already: it's undone, so it's no gap, and nobody is shown it (slice-033c, Design 11). */

const UNDONE = sliceAddedFact({ sliceName: "undone" });

describe("all three, a write that Evolu refuses once the JSON store has it", () => {
  it(
    "is no gap to a look that saw it there, and isn't shown",
    { tags: ["test-id:I-REFUSED-01", "guarantee:store/together-or-told"] },
    async () => {
      // Arrange
      const { refused, looks, meanwhile } = await refusingInMemory();
      const seen: Counts[] = [];
      const looking: Promise<void>[] = [];
      meanwhile(() => {
        const look = looks
          .readOnly({ begins: "now", first: () => Promise.resolve(null), kinds: ["sliceAdded"] })
          .then(({ rows }) => {
            seen.push(countOf(rows.list("sliceAdded")));
          });
        looking.push(look);
        return look;
      });

      // Act
      await expect(refused.write([UNDONE])).rejects.toThrow("disk full");
      await Promise.all(looking);

      // Assert
      expect(seen).toStrictEqual([NONE]);
    },
  );
});

describe("all three, a write that Evolu refused, the JSON store having had it", () => {
  it(
    "isn't decided by, by a command that read it there: its number is given",
    { tags: ["test-id:I-REFUSED-02", "guarantee:store/together-or-told"] },
    async () => {
      // Arrange
      const { refused, looks, meanwhile } = await refusingInMemory();
      const adding: ReturnType<typeof addNumbered>[] = [];
      meanwhile(async () => {
        const add = addNumbered(looks, ALONE);
        adding.push(add);
        await add;
      });

      // Act
      await expect(refused.write([UNDONE])).rejects.toThrow("disk full");
      const [added] = await Promise.all(adding);
      const slices = await looks.list("sliceAdded");

      // Assert
      expect(added?.answer).toStrictEqual({ before: 0, decidedBy: 0 });
      expect(slices.map(({ sliceName }) => sliceName)).toStrictEqual([numbered(NONE)]);
    },
  );
});
