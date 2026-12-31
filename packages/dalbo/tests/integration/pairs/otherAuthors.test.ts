import { describe, expect, it, vi } from "vitest";
import { type EvoluDatabase, everyEvoluStore, type OtherAuthors } from "dalbo-store-evolu";
import {
  type DalboFacts,
  FACTS,
  type Agent,
  agentSchema,
  type DisposableStore,
  type SliceId,
  sliceIdSchema,
} from "dalbo-facts";
import { memoryStore, sliceAddedFact } from "dalbo-facts/shared-test";
import { saidAs } from "#shared-test/saidAs.ts";
import { AUTHOR } from "#tests/helpers/across/partsInMemory.ts";

/**
 * slice-033's `OtherAuthors` (its contract, cases 5 and 15): who's there looked for at each list, each
 * opened once, one that failed to open tried again. That `now()` leaves the runner out is the port's
 * to do, on the real folder (C15), so it isn't asked of this fake.
 */

const OTHER = agentSchema.parse("agent-b");
const FIRST = sliceIdSchema.parse("slice-001");
const SECOND = sliceIdSchema.parse("slice-002");

/** An author's store in memory, holding one slice of theirs; `closed` told as it's closed. */
const storeTelling = async (
  author: Agent,
  sliceId: SliceId,
  closed: () => void,
): Promise<EvoluDatabase<DalboFacts>> => {
  const store = memoryStore({ facts: FACTS, rows: new Map() }, author, {});
  await store.write([sliceAddedFact({ sliceId })]);
  return {
    ...saidAs("evolu", store),
    [Symbol.asyncDispose]: () => {
      closed();
      return Promise.resolve();
    },
  };
};

const storeOf = (author: Agent, sliceId: SliceId) => storeTelling(author, sliceId, () => {});

/** The others, as told: `there` changed by the test, each open counted and each close. */
const othersOpening = (opening: () => Promise<void>) => {
  const nobody: readonly Agent[] = [];
  const seen = { there: nobody, opened: 0, closed: 0 };
  const others: OtherAuthors = {
    now: () => Promise.resolve(seen.there),
    opened: async (author) => {
      seen.opened += 1;
      await opening();
      return storeTelling(author, SECOND, () => {
        seen.closed += 1;
      });
    },
  };
  return { seen, others };
};

const othersIn = () => othersOpening(() => Promise.resolve());

const slicesOf = async (store: DisposableStore<DalboFacts>): Promise<readonly SliceId[]> => {
  const rows = await store.list("sliceAdded");
  return rows.map(({ sliceId }) => sliceId).toSorted();
};

describe(
  "the other authors, looked for at each list",
  { tags: ["joins:evolu-store+other-authors"] },
  () => {
    it("O1: one there only at the second list is opened then, and its rows given (case 5)", async () => {
      // Arrange
      const { seen, others } = othersIn();
      const own = await storeOf(AUTHOR, FIRST);
      const store = everyEvoluStore(own, others);

      // Act, Assert
      await expect(slicesOf(store)).resolves.toStrictEqual(["slice-001"]);

      // Arrange
      seen.there = [OTHER];

      // Act, Assert
      await expect(slicesOf(store)).resolves.toStrictEqual(["slice-001", "slice-002"]);
      await expect(slicesOf(store)).resolves.toStrictEqual(["slice-001", "slice-002"]);

      // Act
      await store[Symbol.asyncDispose]();

      // Assert
      expect(seen).toMatchObject({ opened: 1, closed: 1 });
    });

    it("O2: two lists at once that both find it open it once, and close it once (case 15)", async () => {
      // Arrange
      const { promise: waiting, resolve: open } = Promise.withResolvers<null>();
      const { seen, others } = othersOpening(async () => {
        await waiting;
      });
      seen.there = [OTHER];
      const own = await storeOf(AUTHOR, FIRST);
      const store = everyEvoluStore(own, others);

      // Act
      const both = Promise.all([slicesOf(store), slicesOf(store)]);

      // Assert
      open(null);
      const whole = ["slice-001", "slice-002"];
      await expect(both).resolves.toStrictEqual([whole, whole]);
      await store[Symbol.asyncDispose]();
      expect(seen).toMatchObject({ opened: 1, closed: 1 });
    });
  },
);

describe(
  "another author's store that won't open",
  { tags: ["joins:evolu-store+other-authors"] },
  () => {
    it("O3: one that fails to open is said, and tried again by the next list (case 15)", async () => {
      // Arrange
      const failure = new Error("not yet");
      const opening = vi.fn<() => Promise<void>>(() => Promise.resolve());
      opening.mockRejectedValueOnce(failure);
      const { seen, others } = othersOpening(opening);
      seen.there = [OTHER];
      const own = await storeOf(AUTHOR, FIRST);
      const store = everyEvoluStore(own, others);

      // Act, Assert
      await expect(slicesOf(store)).rejects.toBe(failure);
      await expect(slicesOf(store)).resolves.toStrictEqual(["slice-001", "slice-002"]);

      // Act
      await store[Symbol.asyncDispose]();

      // Assert
      expect(seen).toMatchObject({ opened: 2, closed: 1 });
    });
  },
);
