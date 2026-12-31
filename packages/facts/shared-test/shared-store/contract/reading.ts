import { expect, test } from "vitest";
import type { DalboFacts, FactId, FactOf, StoredHead } from "#src/schema.ts";
import { TEN_SECONDS } from "#src/stores/lockWait.ts";
import { idOf } from "#shared-test/rows/idOf.ts";
import {
  sliceAddedFact,
  sliceStartedOnBranchFact,
  stateSetFact,
} from "#shared-test/rows/sliceFacts.ts";
import { AGENT_A, type Fresh, listedBy, wroteBy } from "#shared-test/shared-store/cases.ts";

/** What's written is listed, every field of it, each kind apart, and once. */

type Fact = FactOf<DalboFacts>;

/** Rows in the order of their ids, so two lists can be compared whatever order a store gave. */
export const byId = <R extends { readonly id: FactId }>(rows: readonly R[]): readonly R[] =>
  rows.toSorted((a, b) => a.id.localeCompare(b.id));

/** Facts as they're listed once agent A has written them. */
const rowsByA = <F extends Fact>(facts: readonly F[]): readonly (Omit<F, "type"> & StoredHead)[] =>
  facts.map((fact) => {
    const { type: _type, ...fields } = fact;
    return { ...fields, id: idOf(fact, AGENT_A), author: AGENT_A };
  });

const keepingFields = (fresh: Fresh): void => {
  test(
    "keeps every field of a slice and its states, nulls too, with each one's id and author",
    { tags: ["test-id:C-READING-01", "guarantee:store/as-it-was-written", "also-in:STORE-07"] },
    async () => {
      // Arrange
      const { open } = await fresh();
      await using store = await open(AGENT_A, TEN_SECONDS);
      const slices = [
        sliceAddedFact({}),
        sliceAddedFact({ sliceId: "slice-001a", parentSliceId: "slice-001" }),
      ];
      const states = [
        stateSetFact({}),
        stateSetFact({ sliceState: "planned", note: "waiting on devalbo" }),
      ];

      // Act
      const written = await store.write([...slices, ...states]);
      const listedSlices = await store.list("sliceAdded");
      const listedStates = await store.list("sliceStateSet");

      // Assert
      expect(written).toMatchObject({ written: 4, skipped: 0 });
      expect(byId(listedSlices)).toStrictEqual(byId(rowsByA(slices)));
      expect(byId(listedStates)).toStrictEqual(byId(rowsByA(states)));
    },
  );
};

const listingApart = (fresh: Fresh): void => {
  test(
    "lists each kind apart",
    { tags: ["test-id:C-READING-02", "guarantee:store/as-it-was-written"] },
    async () => {
      // Arrange
      const { open } = await fresh();
      await using store = await open(AGENT_A, TEN_SECONDS);
      const states = [stateSetFact({}), stateSetFact({ sliceState: "dropped" })];

      // Act
      await store.write([sliceAddedFact({}), ...states, sliceStartedOnBranchFact({})]);
      const slices = await store.list("sliceAdded");
      const listedStates = await store.list("sliceStateSet");
      const starts = await store.list("sliceStartedOnBranch");

      // Assert
      expect(slices).toHaveLength(1);
      expect(listedStates).toHaveLength(2);
      expect(starts).toHaveLength(1);
    },
  );

  test(
    "keeps every field of a slice's start",
    { tags: ["test-id:C-READING-03", "guarantee:store/as-it-was-written"] },
    async () => {
      // Arrange
      const { open } = await fresh();
      await using store = await open(AGENT_A, TEN_SECONDS);
      const started = sliceStartedOnBranchFact({});

      // Act
      await store.write([started]);
      const listed = await store.list("sliceStartedOnBranch");

      // Assert
      expect(listed).toStrictEqual(rowsByA([started]));
    },
  );
};

export const writingAndReading = (fresh: Fresh): void => {
  keepingFields(fresh);
  listingApart(fresh);
};

const givenAgain = (fresh: Fresh): void => {
  test(
    "writes a fact once, however often it's given",
    { tags: ["test-id:C-READING-04", "guarantee:store/written-once", "also-in:STORE-08"] },
    async () => {
      // Arrange
      const { open } = await fresh();
      await using store = await open(AGENT_A, TEN_SECONDS);
      const renamed = sliceAddedFact({ sliceName: "renamed" });

      // Act
      const twice = await store.write([sliceAddedFact({}), sliceAddedFact({})]);
      const oneNew = await store.write([sliceAddedFact({}), renamed]);
      const none = await store.write([]);
      const listed = await store.list("sliceAdded");

      // Assert
      expect(twice).toStrictEqual({
        written: 1,
        skipped: 1,
        ids: new Set([idOf(sliceAddedFact({}), AGENT_A)]),
      });
      // The ids it added, so a command says each fact new or already there (slice-003a1, chosen 4).
      expect(oneNew).toStrictEqual({
        written: 1,
        skipped: 1,
        ids: new Set([idOf(renamed, AGENT_A)]),
      });
      expect(none).toStrictEqual({ written: 0, skipped: 0, ids: new Set() });
      expect(listed).toHaveLength(2);
    },
  );
};

export const writingOnce = (fresh: Fresh): void => {
  givenAgain(fresh);

  test(
    "keeps facts once the store is closed and opened again",
    { tags: ["test-id:C-READING-05", "guarantee:store/kept-for-later", "also-in:STORE-14"] },
    async () => {
      // Arrange
      const { open } = await fresh();
      await wroteBy(open, AGENT_A, [sliceAddedFact({})]);

      // Act
      const listed = await listedBy(open, AGENT_A, "sliceAdded");

      // Assert
      expect(listed.map((row) => row.id)).toStrictEqual([idOf(sliceAddedFact({}), AGENT_A)]);
    },
  );

  test(
    "runs an exclusive body, keeping what it writes and handing back what it gives",
    { tags: ["test-id:C-READING-06"] },
    async () => {
      // Arrange
      const { open } = await fresh();
      await using store = await open(AGENT_A, TEN_SECONDS);

      // Act
      const inBody = await store.exclusive(async () => {
        await store.write([sliceAddedFact({})]);
        const listed = await store.list("sliceAdded");
        return listed.length;
      });
      const after = await store.list("sliceAdded");

      // Assert
      expect(inBody).toBe(1);
      expect(after).toHaveLength(1);
    },
  );
};
