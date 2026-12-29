import { AGENT_A, AGENT_B, type Stage, staged } from "#tests/helpers/readThenWrite/stage.ts";
import { addNumbered, ALONE } from "#tests/helpers/readThenWrite/numbered.ts";
import { countOf, NONE, ONE } from "#tests/helpers/readThenWrite/told.ts";
import { describe, expect, it, vi } from "vitest";
import { idOf, type RealStore, sliceAddedFact } from "dalbo-facts/shared-test";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";

/** Stores kept together that don't hold the same: said, wherever it's seen, and nothing written (slice-033c, Design 11). */

// Each opens three real stores, and one of them again.
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

interface Together {
  readonly kind: RealStore;
  /** Two of its stores, both asked under the lock. */
  readonly one: RealStore;
  readonly another: RealStore;
  /** Its third store, where it has one. */
  readonly rest: readonly RealStore[];
}
const TOGETHER: readonly Together[] = [
  { kind: "sqlite and jsonl-fs", one: "sqlite", another: "jsonl-fs", rest: [] },
  { kind: "sqlite and jsonl-fs", one: "jsonl-fs", another: "sqlite", rest: [] },
  { kind: "sqlite and evolu", one: "sqlite", another: "evolu", rest: [] },
  { kind: "evolu and jsonl-fs", one: "jsonl-fs", another: "evolu", rest: [] },
  { kind: "all three", one: "sqlite", another: "jsonl-fs", rest: ["evolu"] },
  { kind: "all three", one: "jsonl-fs", another: "sqlite", rest: ["evolu"] },
];
const STRANDED = sliceAddedFact({ sliceName: "stranded" });
const APART = { name: "StoreParityError" };

/** How many slices each of the two has, asked by itself. */
const slicesIn = async (stage: Stage, { one, another }: Together) => {
  const first = await stage.alone(one, AGENT_A);
  const second = await stage.alone(another, AGENT_A);
  const inFirst = await first.list("sliceAdded");
  const inSecond = await second.list("sliceAdded");
  return [countOf(inFirst), countOf(inSecond)];
};

describe.each(TOGETHER)("$kind, a row in $one alone", (together) => {
  it(
    "there before the read: it's said, to a command that only reads too, and nothing is written",
    { tags: ["test-id:I-APART-01", "guarantee:store/together-or-told"] },
    async () => {
      // Arrange
      await using stage = await staged(together.kind);
      const only = await stage.alone(together.one, AGENT_A);
      await only.write([STRANDED]);

      // Act
      const writing = addNumbered(stage.store, ALONE);
      await expect(writing).rejects.toMatchObject(APART);
      const reading = stage.store.readOnly({
        begins: "now",
        first: () => Promise.resolve(null),
        kinds: ["sliceAdded"],
      });
      await expect(reading).rejects.toMatchObject(APART);
      const slices = await slicesIn(stage, together);

      // Assert
      expect(slices).toStrictEqual([ONE, NONE]);
    },
  );
});

describe.each(TOGETHER)("$kind, a row in $one alone by the time it has the lock", (together) => {
  it(
    "come between the read and the lock: it's said, and nothing is written",
    { tags: ["test-id:I-APART-02", "guarantee:store/together-or-told"] },
    async () => {
      // Arrange
      await using stage = await staged(together.kind);
      const only = await stage.alone(together.one, AGENT_A);

      // Act
      const writing = addNumbered(stage.store, {
        ...ALONE,
        beforeTheLock: async () => {
          await only.write([STRANDED]);
        },
      });
      await expect(writing).rejects.toMatchObject(APART);
      const slices = await slicesIn(stage, together);

      // Assert
      expect(slices).toStrictEqual([ONE, NONE]);
    },
  );
});

describe.each(TOGETHER)("$kind, one row under two names, in $one and in $another", (together) => {
  it(
    "come between the read and the lock: it's a gap still, and nothing is written",
    { tags: ["test-id:I-APART-03", "guarantee:store/together-or-told"] },
    async () => {
      // Arrange
      await using stage = await staged(together.kind);
      const id = idOf(STRANDED, AGENT_A);
      const ones = await stage.alone(together.one, AGENT_A);
      const others = await stage.alone(together.another, AGENT_B);
      const rest = await Promise.all(together.rest.map((store) => stage.alone(store, AGENT_A)));

      // Act
      const writing = addNumbered(stage.store, {
        ...ALONE,
        beforeTheLock: async () => {
          await ones.keep([{ id, author: AGENT_A, fact: STRANDED }]);
          await others.keep([{ id, author: AGENT_B, fact: STRANDED }]);
          // There too, so its two names are all that's apart.
          await Promise.all(
            rest.map((store) => store.keep([{ id, author: AGENT_A, fact: STRANDED }])),
          );
        },
      });
      await expect(writing).rejects.toMatchObject(APART);
      const slices = await ones.list("sliceAdded");

      // Assert
      expect(slices).toHaveLength(1);
    },
  );
});
