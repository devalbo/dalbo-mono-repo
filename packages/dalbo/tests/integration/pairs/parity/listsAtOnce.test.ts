import { describe, expect, it, vi } from "vitest";
import { StoreParityError } from "dalbo-store-interface";
import { endsWithin, turnsGone } from "#tests/helpers/across/turns.ts";
import {
  FACT,
  KINDS,
  type Over,
  OVERS,
  passing,
  passingWith,
  TURNS,
} from "#tests/integration/pairs/parity/passing.ts";

/** slice-033's parity at its seam (its contract, cases 14, 16 and 20): lists at once, and one beside an `exclusive`. */

const saysParity = <T>(ended: PromiseSettledResult<T>) =>
  ended.status === "rejected" && ended.reason instanceof StoreParityError;

describe.each(OVERS)(
  "lists at once, over the %s",
  { tags: ["joins:its-stores+parity"] },
  (over) => {
    it("P14: three kinds at once, a row landing in each, are all given (case 14)", async () => {
      // Arrange
      const { parity } = passing(over);

      // Act
      const lists = Promise.all(KINDS.map((kind) => parity.list(kind)));

      // Assert
      const listed = await endsWithin(TURNS, lists);
      expect(listed.map((rows) => rows.length)).toStrictEqual([1, 1, 1]);
    });

    it("P14: two at once, one truly missing a row: that one says so, the other is given", async () => {
      // Arrange
      const { parity, strand } = passingWith(over, { not: ["sliceStateSet"] });
      await strand(FACT.sliceStateSet);

      // Act
      const both = Promise.allSettled([parity.list("sliceStateSet"), parity.list("sliceAdded")]);

      // Assert
      const [missing, given] = await endsWithin(TURNS, both);
      expect(saysParity(missing)).toBe(true);
      expect(given).toMatchObject({ status: "fulfilled", value: [{ sliceId: "slice-001" }] });
    });
  },
);

describe.each(OVERS)(
  "a list begun before exclusive, over the %s",
  { tags: ["joins:its-stores+parity"] },
  (over) => {
    it("P16: a list begun before exclusive waits for its body, and both end (case 16)", async () => {
      // Arrange
      // The row has landed, and the first look's other stores wait here till the body runs.
      const { promise: running, resolve: bodyRuns } = Promise.withResolvers<null>();
      const { promise: met, resolve: hasLanded } = Promise.withResolvers<null>();
      const { parity } = passingWith(over, {
        not: ["sliceStateSet"],
        landed: async () => {
          hasLanded(null);
          await running;
        },
      });
      const ended = vi.fn<() => void>();

      // Act
      const list = parity.list("sliceAdded").finally(ended);
      await endsWithin(TURNS, met);
      const body = parity.exclusive(async () => {
        bodyRuns(null);
        const inside = await parity.list("sliceStateSet");
        await turnsGone(50);
        return { inside: inside.length, endedInside: ended.mock.calls };
      });

      // Assert
      await expect(endsWithin(TURNS, body)).resolves.toStrictEqual({ inside: 0, endedInside: [] });
      await expect(endsWithin(TURNS, list)).resolves.toHaveLength(1);
    });
  },
);

/** A look begun by something else in a body, with another body to come or none: what it gave, and the takings. */
const lookOutlived = async (over: Over, next: "none" | "another") => {
  const { promise: nextRuns, resolve: runs } = Promise.withResolvers<null>();
  const { parity, taken } = passingWith(over, {
    // The row has landed; with another body to come, the look's other stores wait till it runs.
    landed: async () => {
      if (next === "another") await nextRuns;
    },
  });
  const { begun } = await parity.exclusive(async () => {
    const list = endsWithin(TURNS, parity.list("sliceAdded"));
    await turnsGone(20);
    return { begun: list };
  });
  if (next === "another") {
    await parity.exclusive(async () => {
      runs(null);
      await turnsGone(50);
    });
  }
  const rows = await begun;
  return { rows: rows.length, taken: taken() };
};

describe.each(OVERS)(
  "a look its body doesn't outlast, over the %s",
  { tags: ["joins:its-stores+parity"] },
  (over) => {
    // Each body's taking, and the second look's.
    it.each<[next: "none" | "another", taken: 2 | 3]>([
      ["none", 2],
      ["another", 3],
    ])(
      "P17: begun by something else in a body, %s running as it ends: it looks again (case 20)",
      async (next, taken) => {
        // Act
        const looked = await lookOutlived(over, next);

        // Assert
        expect(looked).toStrictEqual({ rows: 1, taken });
      },
    );
  },
);
