import { expect, test } from "vitest";
import type { DalboFacts } from "#src/schema.ts";
import { TEN_SECONDS } from "#src/stores/lockWait.ts";
import type { Batches, FactStore } from "#src/stores/store.ts";
import { sliceAddedFact, stateSetFact } from "#shared-test/rows/sliceFacts.ts";
import {
  AGENT_A,
  type Fresh,
  listedBy,
  refusalOf,
  wroteBy,
} from "#shared-test/shared-store/cases.ts";
import {
  HOLDS,
  type SharedStorage,
  type SharedStore,
} from "#shared-test/shared-store/sharedStore.contract.ts";

/** What each store declares of its writes (store.ts, `Batches`): more than one kept together is completed by a copy. */
const batchesOf = (store: SharedStore): Batches =>
  store === "memory" || HOLDS[store].length === 1 ? "all-or-none" : "completable";

type Refusal = Awaited<ReturnType<typeof refusalOf>>;

/** A place a command writes from. */
interface Place {
  readonly where: "outside exclusive" | "under exclusive";
  readonly within: (
    store: FactStore<DalboFacts>,
    write: () => Promise<Refusal>,
  ) => Promise<Refusal>;
}

const PLACES: readonly Place[] = [
  { where: "outside exclusive", within: (_store, write) => write() },
  { where: "under exclusive", within: (store, write) => store.exclusive(write) },
];

/** What a store refused a write partway gives: the refusal and what it lists then, and a write once the refusal is lifted. */
const refusedThenLifted = async ({ open, refusing }: SharedStorage, within: Place["within"]) => {
  await using store = await open(AGENT_A, TEN_SECONDS);
  const lift = await refusing("sliceStateSet");
  const refused = await within(store, () =>
    refusalOf(store.write([sliceAddedFact({}), stateSetFact({})])),
  );
  const slices = await store.list("sliceAdded");
  const states = await store.list("sliceStateSet");
  await lift();
  const again = await store.write([sliceAddedFact({})]);
  return { refused, slices, states, again };
};

/**
 * A write whose second fact's type the storage refuses (slice-003a1, Design 3, V5 to V9): refused,
 * under `exclusive` and outside it, none of its facts listed; then, the refusal lifted, a write kept
 * by the store that was refused, and by one opened after. The body under `exclusive` returns the
 * refusal, not throws, as `signAndWriteWith`'s does, so the lock's end commits what's kept.
 */
const refusedPartway = (fresh: Fresh, { where, within }: Place): void => {
  test(
    `keeps none of a write refused partway, ${where}`,
    {
      tags: ["test-id:C-BATCHES-01", "guarantee:store/refused-changes-nothing", "also-in:STORE-02"],
    },
    async () => {
      // Arrange
      const storage = await fresh();

      // Act
      const { refused, slices, states, again } = await refusedThenLifted(storage, within);
      const after = await wroteBy(storage.open, AGENT_A, [stateSetFact({})]);
      const kept = await listedBy(storage.open, AGENT_A, "sliceAdded");

      // Assert
      expect(refused).toBeInstanceOf(Error);
      expect({ slices, states }).toStrictEqual({ slices: [], states: [] });
      expect(again).toMatchObject({ written: 1 });
      expect(after).toMatchObject({ written: 1 });
      expect(kept).toHaveLength(1);
    },
  );
};

export const allOrNone = (kind: SharedStore, fresh: Fresh): void => {
  test("declares its batches", { tags: ["test-id:C-BATCHES-02"] }, async () => {
    // Arrange
    const { open } = await fresh();

    // Act
    await using store = await open(AGENT_A, TEN_SECONDS);

    // Assert
    expect(store.batches).toBe(batchesOf(kind));
  });

  for (const place of PLACES) refusedPartway(fresh, place);
};
