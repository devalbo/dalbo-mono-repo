import { expect, test } from "vitest";
import { ROW_KINDS } from "#src/kinds/lists.ts";
import { ValueUnknown } from "#src/repoLists/repoLists.ts";
import type { DalboFacts, StoredOf } from "#src/schema.ts";
import { TEN_SECONDS } from "#src/stores/lockWait.ts";
import type { FactStore } from "#src/stores/store.ts";
import { brokenBy } from "#shared-test/rows/broken.ts";
import { sliceAddedFact, stateSetFact } from "#shared-test/rows/sliceFacts.ts";
import { AGENT_A, type Fresh, refusalOf, slice } from "#shared-test/shared-store/cases.ts";
import {
  type SharedStorage,
  type SharedStore,
  THROWN_BODY,
  type ThrownBody,
} from "#shared-test/shared-store/sharedStore.contract.ts";

/** What one dalbo's write leaves, whole or refused, and a body's (slice-031a). */

const refusedByItsKind = (fresh: Fresh): void => {
  test(
    "refuses to write a fact its kind's schema refuses, keeping none",
    {
      tags: ["test-id:C-WRITES-01", "guarantee:store/refused-changes-nothing", "also-in:STORE-02"],
    },
    async () => {
      // Arrange
      const { open } = await fresh();
      await using store = await open(AGENT_A, TEN_SECONDS);
      const bad = brokenBy(sliceAddedFact({ sliceName: "bad" }), {
        sliceId: "not a slice id",
      });

      // Act
      const refused = await refusalOf(store.write([sliceAddedFact({}), bad]));
      const listed = await store.list("sliceAdded");

      // Assert
      expect(refused).toBeInstanceOf(Error);
      expect(listed).toStrictEqual([]);
    },
  );
};

const refusedByTheLists = (fresh: Fresh): void => {
  test(
    "refuses to write a word off the repo's lists, keeping none",
    { tags: ["test-id:C-WRITES-02", "guarantee:store/refused-changes-nothing"] },
    async () => {
      // Arrange
      const { open } = await fresh();
      await using store = await open(AGENT_A, TEN_SECONDS);
      const unlisted = stateSetFact({ sliceState: "frobbed" });

      // Act
      const refused = await refusalOf(store.write([sliceAddedFact({}), unlisted]));
      const slices = await store.list("sliceAdded");
      const states = await store.list("sliceStateSet");

      // Assert
      expect(refused).toBeInstanceOf(ValueUnknown);
      expect(slices).toStrictEqual([]);
      expect(states).toStrictEqual([]);
    },
  );
};
const refusingWhatItDoesntWrite = (fresh: Fresh): void => {
  refusedByItsKind(fresh);
  refusedByTheLists(fresh);
};

const writingWhole = (fresh: Fresh): void => {
  test("lists every kind empty in a new store", { tags: ["test-id:C-WRITES-03"] }, async () => {
    // Arrange
    const { open } = await fresh();
    await using store = await open(AGENT_A, TEN_SECONDS);

    for (const kind of ROW_KINDS) {
      // Act
      const listed = await store.list(kind);

      // Assert
      expect({ kind, listed }).toStrictEqual({ kind, listed: [] });
    }
  });

  // About one slice: the JSON store keeps each slice's in files of its own.
  test(
    "keeps every fact of a big write",
    { tags: ["test-id:C-WRITES-04", "guarantee:store/as-it-was-written"] },
    async () => {
      // Arrange
      const { open } = await fresh();
      await using store = await open(AGENT_A, TEN_SECONDS);
      const states = Array.from({ length: 500 }, (_, at) => stateSetFact({ note: `state ${at}` }));

      // Act
      const written = await store.write(states);
      const listed = await store.list("sliceStateSet");

      // Assert
      expect(written).toMatchObject({ written: 500 });
      expect(listed).toHaveLength(500);
    },
  );
};

type SliceName = StoredOf<DalboFacts, "sliceAdded">["sliceName"];

/** The names of the slices listed, in order of their letters. */
const names = async (store: FactStore<DalboFacts>): Promise<readonly SliceName[]> => {
  const slices = await store.list("sliceAdded");
  return slices.map(({ sliceName }) => sliceName).toSorted();
};

type When = "before the body" | "inside it";

/**
 * A slice's states refused from `when` till it's lifted, or nothing where this store's are refused at the other time.
 * SQLite's trigger can't be planted inside, where it meets the body's own lock, and refuses its
 * one type alone; a folder read only refuses every write, so it's put on for the one.
 */
const refusedFrom = (
  when: When,
  kind: SharedStore,
  refusing: SharedStorage["refusing"],
): Promise<() => Promise<void>> => {
  const plantedAt: When = kind === "sqlite" ? "before the body" : "inside it";
  return when === plantedAt ? refusing("sliceStateSet") : Promise.resolve(() => Promise.resolve());
};

const refusedWithinABody = (kind: SharedStore, fresh: Fresh): void => {
  test(
    "keeps the other writes of a body one of whose writes is refused",
    { tags: ["test-id:C-WRITES-05", "guarantee:store/refused-changes-nothing"] },
    async () => {
      // Arrange
      const { open, refusing } = await fresh();
      await using store = await open(AGENT_A, TEN_SECONDS);
      const liftAfter = await refusedFrom("before the body", kind, refusing);

      // Act
      const refused = await store.exclusive(async () => {
        await store.write([slice("first")]);
        const lift = await refusedFrom("inside it", kind, refusing);
        const refusal = await refusalOf(store.write([slice("refused"), stateSetFact({})]));
        await lift();
        await store.write([slice("last")]);
        return refusal;
      });
      await liftAfter();
      const kept = await names(store);

      // Assert
      expect(refused).toBeInstanceOf(Error);
      expect(kept).toStrictEqual(["first", "last"]);
    },
  );
};

const THROWN = slice("before it threw");

/** What a list gives of what a body wrote before it threw, as THROWN_BODY says it. */
const leftBy = async (store: FactStore<DalboFacts>): Promise<ThrownBody> => {
  const listed = await store.list("sliceAdded");
  return listed.some(({ sliceName }) => sliceName === THROWN.sliceName) ? "kept" : "undone";
};

const throwingAfterAWrite = (kind: SharedStore, fresh: Fresh): void => {
  test(
    `leaves what a body wrote before it threw ${THROWN_BODY[kind]}, and throws what it threw`,
    { tags: ["test-id:C-WRITES-06"] },
    async () => {
      // Arrange
      const { open } = await fresh();
      await using store = await open(AGENT_A, TEN_SECONDS);
      const thrown = new Error("the body's own");

      // Act
      const refusal = await refusalOf(
        store.exclusive(async () => {
          await store.write([THROWN]);
          throw thrown;
        }),
      );
      const left = await leftBy(store);
      await store.write([slice("after it threw")]);
      const leftThen = await leftBy(store);

      // Assert
      expect(refusal).toBe(thrown);
      expect([left, leftThen]).toStrictEqual([THROWN_BODY[kind], THROWN_BODY[kind]]);
    },
  );
};

/** A write's cases, on one dalbo alone. */
export const writingAlone = (kind: SharedStore, fresh: Fresh): void => {
  refusingWhatItDoesntWrite(fresh);
  writingWhole(fresh);
  refusedWithinABody(kind, fresh);
  throwingAfterAWrite(kind, fresh);
};
