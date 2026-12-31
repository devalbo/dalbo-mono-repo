import { expect, test } from "vitest";
import { measureValueSchema } from "#src/kinds/brands.ts";
import { TEN_SECONDS } from "#src/stores/lockWait.ts";
import {
  AGENT_A,
  type Fresh,
  otherApartOn,
  otherOn,
  SHORT,
  slice,
  AGENT_B,
} from "#shared-test/shared-store/cases.ts";
import {
  errorNameSchema,
  HOLDS,
  type OtherDalbo,
  type OtherEnded,
  type RealStore,
} from "#shared-test/shared-store/sharedStore.contract.ts";

/** Two dalbos on one store: who waits, and what each sees (slice-031a). Which other dalbo each asks for is what its case needs. */

const DONE: OtherEnded = { is: "done" };
const LOCKED: OtherEnded = { is: "refused", error: errorNameSchema.parse("StoreLocked") };
const listed = (count: 0 | 1): OtherEnded => ({
  is: "listed",
  count: measureValueSchema.parse(count),
});

/** How a write by another dalbo ended. */
const wroteIn = async (other: OtherDalbo): Promise<OtherEnded> => {
  const { ended } = await other.begin("write");
  return ended;
};

const holdingOthersOff = (fresh: Fresh): void => {
  test.each<"write" | "keep">(["write", "keep"])(
    "holds another's %s off while an exclusive body runs: past its wait it's StoreLocked, nothing kept",
    { tags: ["test-id:C-HOLDING-01", "guarantee:store/waits-then-says", "also-in:STORE-15"] },
    async (what) => {
      // Arrange
      const storage = await fresh();
      await using store = await storage.open(AGENT_A, TEN_SECONDS);
      await using other = await otherOn(storage, SHORT, AGENT_B);

      // Act
      const how = await store.exclusive(async () => {
        const { ended } = await other.begin(what);
        return ended;
      });
      const kept = await store.list("sliceAdded");

      // Assert
      expect(how).toStrictEqual(LOCKED);
      expect(kept).toStrictEqual([]);
    },
  );
};

const lettingItInAfter = (fresh: Fresh): void => {
  test(
    "lets the other in once the body has ended",
    { tags: ["test-id:C-HOLDING-02", "guarantee:store/one-writer-at-a-time"] },
    async () => {
      // Arrange
      const storage = await fresh();
      await using store = await storage.open(AGENT_A, TEN_SECONDS);
      await using other = await otherOn(storage, TEN_SECONDS, AGENT_B);

      // Act
      const { inBody, ended } = await store.exclusive(async () => {
        const begun = await other.begin("write");
        const during = await store.list("sliceAdded");
        return { inBody: during, ended: begun.ended };
      });
      const how = await ended;
      const after = await store.list("sliceAdded");

      // Assert
      expect(inBody).toStrictEqual([]);
      expect(how).toStrictEqual(DONE);
      expect(after).toHaveLength(1);
    },
  );
};

const seeingOthers = (fresh: Fresh): void => {
  test(
    "lists what's there now: what another wrote since, by the same author and by another",
    { tags: ["test-id:C-HOLDING-03", "guarantee:store/others-seen", "also-in:STORE-03"] },
    async () => {
      // Arrange
      const storage = await fresh();
      await using store = await storage.open(AGENT_A, TEN_SECONDS);
      await using same = await otherApartOn(storage, AGENT_A);
      await using another = await otherApartOn(storage, AGENT_B);
      const before = await store.list("sliceAdded");
      expect(before).toStrictEqual([]);

      for (const [at, other] of [same, another, same, another].entries()) {
        // Act
        const how = await wroteIn(other);
        const now = await store.list("sliceAdded");

        // Assert
        expect(how).toStrictEqual(DONE);
        expect(now).toHaveLength(at + 1);
      }
    },
  );
};

const seeingAFirst = (fresh: Fresh): void => {
  test(
    "lists an author's facts whose first dalbo came after it was opened, and had listed",
    { tags: ["test-id:C-HOLDING-04", "guarantee:store/others-seen"] },
    async () => {
      // Arrange
      const storage = await fresh();
      await using store = await storage.open(AGENT_A, TEN_SECONDS);
      const before = await store.list("sliceAdded");
      await using other = await otherApartOn(storage, AGENT_B);

      // Act
      const how = await wroteIn(other);
      const after = await store.list("sliceAdded");

      // Assert
      expect(before).toStrictEqual([]);
      expect(how).toStrictEqual(DONE);
      expect(after).toHaveLength(1);
    },
  );
};

const lookingFirst = (fresh: Fresh): void => {
  // The other's file stays open, so SQLite's `-wal` holds its write: the look at the store's version
  // reads that, and a connection it left open would hold the store's own open to what was there then.
  test(
    "looks at a store another has open and has written to, then opens it and writes",
    { tags: ["test-id:C-HOLDING-05", "guarantee:store/others-seen"] },
    async () => {
      // Arrange
      const storage = await fresh();
      await using other = await otherOn(storage, TEN_SECONDS, AGENT_B);
      const how = await wroteIn(other);

      // Act
      await using store = await storage.open(AGENT_A, TEN_SECONDS);
      await store.write([slice("after the look")]);
      const both = await store.list("sliceAdded");

      // Assert
      expect(how).toStrictEqual(DONE);
      expect(both).toHaveLength(2);
    },
  );
};

const lettingAListIn = (fresh: Fresh): void => {
  test(
    "lets another list during a write, giving what was there before it or after",
    { tags: ["test-id:C-HOLDING-06", "guarantee:store/one-moment"] },
    async () => {
      // Arrange
      const storage = await fresh();
      await using store = await storage.open(AGENT_A, TEN_SECONDS);
      await using other = await otherOn(storage, TEN_SECONDS, AGENT_B);

      // Act
      const how = await store.exclusive(async () => {
        await store.write([slice("partway")]);
        const { ended } = await other.begin("list");
        return ended;
      });

      // Assert
      expect([listed(0), listed(1)]).toContainEqual(how);
    },
  );
};

const listWaits = (fresh: Fresh): void => {
  test(
    "has another's list wait for a write partway: past its wait it's StoreLocked",
    { tags: ["test-id:C-HOLDING-07", "guarantee:store/waits-then-says"] },
    async () => {
      // Arrange
      const storage = await fresh();
      await using store = await storage.open(AGENT_A, TEN_SECONDS);
      await using other = await otherOn(storage, SHORT, AGENT_B);

      // Act
      const how = await store.exclusive(async () => {
        await store.write([slice("partway")]);
        const { ended } = await other.begin("list");
        return ended;
      });

      // Assert
      expect(how).toStrictEqual(LOCKED);
    },
  );
};

const listHasItWhole = (fresh: Fresh): void => {
  test(
    "gives another's list, begun during a write, the whole of it once it's done",
    { tags: ["test-id:C-HOLDING-08", "guarantee:store/one-moment"] },
    async () => {
      // Arrange
      const storage = await fresh();
      await using store = await storage.open(AGENT_A, TEN_SECONDS);
      await using other = await otherOn(storage, TEN_SECONDS, AGENT_B);

      // Act
      const { ended } = await store.exclusive(async () => {
        await store.write([slice("partway")]);
        return other.begin("list");
      });
      const how = await ended;

      // Assert
      expect(how).toStrictEqual(listed(1));
    },
  );
};
const havingAListWait = (fresh: Fresh): void => {
  listWaits(fresh);
  listHasItWhole(fresh);
};

/** SQLite shows nobody a write till it's done, and any store beside it does: so only there does a list begun during one find a gap, and wait. */
const listingDuringAWrite = (kind: RealStore): ((fresh: Fresh) => void) => {
  const held = HOLDS[kind];
  return held.length > 1 && held.includes("sqlite") ? havingAListWait : lettingAListIn;
};

/** Every case with another dalbo. */
export const withAnother = (kind: RealStore, fresh: Fresh): void => {
  holdingOthersOff(fresh);
  lettingItInAfter(fresh);
  seeingOthers(fresh);
  seeingAFirst(fresh);
  lookingFirst(fresh);
  listingDuringAWrite(kind)(fresh);
};
