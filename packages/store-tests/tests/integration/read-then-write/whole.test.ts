import {
  addNumbered,
  addStarted,
  ALONE,
  type Opened,
} from "#tests/helpers/readThenWrite/numbered.ts";
import { DONE, STARTED_AT_ONCE } from "#tests/helpers/readThenWrite/told.ts";
import { describe, expect, it, vi } from "vitest";
import { SHORT, REAL_STORES, staged } from "#tests/helpers/readThenWrite/stage.ts";
import type { ShownWords } from "dalbo-brands";
import { TEN_SECONDS } from "dalbo-facts";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";

/** What a command reads is of one moment, and what it writes is there whole or not at all (slice-033c, Designs 2 and 7). */

// Its tests start another dalbo.
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const ROUNDS = [1, 2, 3, 4, 5];

/** Each slice's name and each state's note as one reading has them: the same names, where it's of one moment. */
const readingOf = async (store: Opened) => {
  const { rows } = await store.readOnly({
    begins: "now",
    first: () => Promise.resolve(null),
    kinds: ["sliceStateSet", "sliceAdded"],
  });
  return {
    slices: rows.list("sliceAdded").map(({ sliceName }) => String(sliceName)),
    states: rows.list("sliceStateSet").map(({ note }) => String(note)),
  };
};
type Reading = Awaited<ReturnType<typeof readingOf>>;

/** How the other ended, and each reading made till then. */
interface Watched {
  readonly how: ShownWords;
  readonly readings: readonly Reading[];
}

/** Reads again and again till `ended` has. */
const readTill = async (store: Opened, ended: Promise<ShownWords>): Promise<Watched> => {
  const readings: Reading[] = [];
  const over = new AbortController();
  const ending = ended.finally(() => {
    over.abort();
  });
  while (!over.signal.aborted) {
    const reading = await readingOf(store);
    readings.push(reading);
    await new Promise((resolve) => {
      setImmediate(resolve);
    });
  }
  const how = await ending;
  return { how, readings };
};

describe.each(REAL_STORES)("%s: what it reads is of one moment", (kind) => {
  it(
    "has a write's rows of two kinds both or neither, however many are written as it reads",
    { tags: ["test-id:I-WHOLE-01", "guarantee:store/one-moment", "also-in:STORE-12"] },
    async () => {
      // Arrange
      await using stage = await staged(kind);
      const other = await stage.other(TEN_SECONDS);
      const watched: Watched[] = [];

      // Act
      for (const round of ROUNDS) {
        const { ended } = await other.begin("start");
        const seen = await readTill(stage.store, ended);
        watched[round - 1] = seen;
      }
      const last = await readingOf(stage.store);

      // Assert
      expect(watched.map(({ how }) => how)).toStrictEqual(ROUNDS.map(() => DONE));
      const readings = watched.flatMap((each) => each.readings);
      const torn = readings.filter(
        ({ slices, states }) => slices.toSorted().join(", ") !== states.toSorted().join(", "),
      );
      expect(torn).toStrictEqual([]);
      expect(last.slices).toHaveLength(ROUNDS.length * STARTED_AT_ONCE);
      const partway = readings.filter(({ slices }) => slices.length % STARTED_AT_ONCE > 0);
      expect(partway.length, "readings that met the other's writes").toBeGreaterThan(0);
    },
  );
});

describe.each(REAL_STORES)("%s: with nothing to write", (kind) => {
  it("writes nothing, and its answer is given", { tags: ["test-id:I-WHOLE-02"] }, async () => {
    // Arrange
    await using stage = await staged(kind);

    // Act
    const came = await stage.store.readThenWrite({
      begins: "now",
      first: () => Promise.resolve(null),
      kinds: ["sliceAdded"],
      before: () => Promise.resolve({ is: "hold", found: null }),
      decide: () => Promise.resolve({ facts: null, answer: "refused" }),
    });

    // Assert
    expect(came).toStrictEqual({ answer: "refused", written: null });
  });
});

describe.each(REAL_STORES)("%s: nothing is kept", (kind) => {
  it(
    "where its deciding throws, and the next command has the store",
    { tags: ["test-id:I-WHOLE-03", "guarantee:store/refused-changes-nothing"] },
    async () => {
      // Arrange
      await using stage = await staged(kind);
      const other = await stage.other(SHORT);
      const thrown = addNumbered(stage.store, {
        ...ALONE,
        underTheLock: () => Promise.reject(new Error("by the test")),
      });

      // Act
      await expect(thrown).rejects.toThrow("by the test");
      const next = await other.does("add");
      const slices = await stage.store.list("sliceAdded");

      // Assert
      expect(next).toBe(DONE);
      expect(slices).toHaveLength(1);
    },
  );

  it(
    "where the store refuses it partway, and the next command has the store",
    { tags: ["test-id:I-WHOLE-04", "guarantee:store/refused-changes-nothing"] },
    async () => {
      // Arrange
      await using stage = await staged(kind);
      const lift = await stage.refusing("sliceStateSet");

      // Act
      await expect(addStarted(stage.store)).rejects.toThrow(Error);
      await lift();
      await addStarted(stage.store);
      const slices = await stage.store.list("sliceAdded");
      const states = await stage.store.list("sliceStateSet");

      // Assert
      expect([slices.length, states.length]).toStrictEqual([1, 1]);
    },
  );
});
