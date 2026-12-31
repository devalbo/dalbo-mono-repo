import { expect, test } from "vitest";
import type { DalboFacts } from "#src/schema.ts";
import { TEN_SECONDS } from "#src/stores/lockWait.ts";
import type { KeptOf } from "#src/stores/store.ts";
import { brokenBy } from "#shared-test/rows/broken.ts";
import { idOf } from "#shared-test/rows/idOf.ts";
import { sliceAddedFact, stateSetFact } from "#shared-test/rows/sliceFacts.ts";
import { AGENT_A, AGENT_B, type Fresh } from "#shared-test/shared-store/cases.ts";
import { HOLDS, type SharedStore } from "#shared-test/shared-store/sharedStore.contract.ts";

/**
 * The FactStore contract's `keep` (slice-003a2a, Design 2), run with the rest of it by
 * `factStoreContract`: rows that have an id and an author already, kept as given.
 */

/** An id other than the fact's own, as a row brought from elsewhere may carry. */
const GIVEN = idOf(sliceAddedFact({ sliceName: "where the id came from" }), AGENT_A);

/** A's row of a fact, by the fact's own id. */
const ofAgentA = (fact: KeptOf<DalboFacts>["fact"]): KeptOf<DalboFacts> => ({
  id: idOf(fact, AGENT_A),
  author: AGENT_A,
  fact,
});

/** B's row, given to a store A opened. */
const THEIRS: KeptOf<DalboFacts> = { id: GIVEN, author: AGENT_B, fact: sliceAddedFact({}) };

/** Whether a store keeps another author's rows: SQLite's and the JSON store do. Evolu, alone or with others, only its own. */
const keepsAnyAuthors = (store: SharedStore): boolean =>
  store === "memory" || !HOLDS[store].includes("evolu");

const keepingTheirs = (fresh: Fresh): void => {
  test(
    "keeps another author's row",
    { tags: ["test-id:C-KEEPING-01", "guarantee:store/kept-as-given"] },
    async () => {
      // Arrange
      const { open } = await fresh();
      await using store = await open(AGENT_A, TEN_SECONDS);

      // Act
      const kept = await store.keep([THEIRS]);
      const listed = await store.list("sliceAdded");

      // Assert
      expect(kept).toMatchObject({ written: 1 });
      expect(listed.map((row) => row.author)).toStrictEqual([AGENT_B]);
    },
  );
};

const refusingTheirs = (fresh: Fresh): void => {
  test(
    "refuses another author's row",
    { tags: ["test-id:C-KEEPING-02", "guarantee:store/refused-changes-nothing"] },
    async () => {
      // Arrange
      const { open } = await fresh();
      await using store = await open(AGENT_A, TEN_SECONDS);

      // Act
      const kept = store.keep([THEIRS]);

      // Assert
      await expect(kept).rejects.toThrow(Error);
      const listed = await store.list("sliceAdded");
      expect(listed).toStrictEqual([]);
    },
  );
};

export const keepingRows = (kind: SharedStore, fresh: Fresh): void => {
  test(
    "keeps rows with the ids and authors given, and a row whose id is held is left alone",
    { tags: ["test-id:C-KEEPING-03", "guarantee:store/kept-as-given", "also-in:STORE-10"] },
    async () => {
      // Arrange
      const { open } = await fresh();
      await using store = await open(AGENT_A, TEN_SECONDS);
      const { type: _type, ...fields } = sliceAddedFact({});
      const row = { id: GIVEN, author: AGENT_A, fact: sliceAddedFact({}) };
      const other = { ...row, fact: sliceAddedFact({ sliceName: "another, under the same id" }) };

      // Act
      const first = await store.keep([row]);
      const again = await store.keep([row, other]);
      const listed = await store.list("sliceAdded");

      // Assert
      expect(first).toStrictEqual({ written: 1, skipped: 0, ids: new Set([GIVEN]) });
      expect(again).toStrictEqual({ written: 0, skipped: 2, ids: new Set() });
      expect(listed).toStrictEqual([{ ...fields, id: GIVEN, author: AGENT_A }]);
    },
  );

  const theirs = keepsAnyAuthors(kind) ? keepingTheirs : refusingTheirs;
  theirs(fresh);
};

/** What a store refuses to keep, keeping none. */
const refusedByItsKind = (fresh: Fresh): void => {
  test(
    "refuses a row its kind's schema refuses, keeping none",
    { tags: ["test-id:C-KEEPING-04", "guarantee:store/refused-changes-nothing"] },
    async () => {
      // Arrange
      const { open } = await fresh();
      await using store = await open(AGENT_A, TEN_SECONDS);
      // One character too many, which only the schema refuses: an empty name SQLite refuses by itself.
      const bad = brokenBy(sliceAddedFact({ sliceName: "bad" }), { sliceName: "a".repeat(501) });

      // Act
      const kept = store.keep([
        ofAgentA(sliceAddedFact({})),
        { id: GIVEN, author: AGENT_A, fact: bad },
      ]);

      // Assert
      await expect(kept).rejects.toThrow(Error);
      const listed = await store.list("sliceAdded");
      expect(listed).toStrictEqual([]);
    },
  );
};

const refusedPartway = (fresh: Fresh): void => {
  test(
    "keeps none of a keep refused partway",
    { tags: ["test-id:C-KEEPING-05", "guarantee:store/refused-changes-nothing"] },
    async () => {
      // Arrange
      const { open, refusing } = await fresh();
      await using store = await open(AGENT_A, TEN_SECONDS);
      const lift = await refusing("sliceStateSet");

      // Act
      const kept = store.keep([ofAgentA(sliceAddedFact({})), ofAgentA(stateSetFact({}))]);

      // Assert
      await expect(kept).rejects.toThrow(Error);
      const listed = await store.list("sliceAdded");
      expect(listed).toStrictEqual([]);
      await lift();
    },
  );
};
export const keepingRefused = (fresh: Fresh): void => {
  refusedByItsKind(fresh);
  refusedPartway(fresh);
};
