import { expect, it } from "vitest";
import { TEN_SECONDS } from "../../src/stores/lockWait.ts";
import { AGENT_A, otherApartOn, otherOn, SHORT, slice } from "./cases.ts";
import type { Fresh } from "./factStoreContract.ts";
import { type SharedStore, THROWN_BODY } from "./sharedStore.contract.ts";

/** Two dalbos on one store: who waits, and what each sees (slice-031a). Which other dalbo each asks for is what its case needs. */

const DONE = { is: "done" };
const LOCKED = { is: "refused", error: "StoreLocked" };

const holdingOthersOff = (fresh: Fresh): void => {
  it.each(["write", "keep"] as const)(
    "holds another's %s off while an exclusive body runs: past its wait it's StoreLocked, nothing kept",
    async (what) => {
      const storage = await fresh();
      await using store = await storage.open(AGENT_A, TEN_SECONDS);
      await using other = await otherOn(storage, SHORT);
      const how = await store.exclusive(async () => (await other.begin(what)).ended);
      expect(how).toEqual(LOCKED);
      expect(await store.list("sliceAdded")).toEqual([]);
    },
  );

  it("lets the other in once the body has ended", async () => {
    const storage = await fresh();
    await using store = await storage.open(AGENT_A, TEN_SECONDS);
    await using other = await otherOn(storage);
    const { inBody, ended } = await store.exclusive(async () => {
      const begun = await other.begin("write");
      return { inBody: await store.list("sliceAdded"), ended: begun.ended };
    });
    expect(inBody).toEqual([]);
    expect(await ended).toEqual(DONE);
    expect(await store.list("sliceAdded")).toHaveLength(1);
  });
};

const seeingOthers = (fresh: Fresh): void => {
  it("lists what's there now: what another wrote since, by the same author and by another", async () => {
    const storage = await fresh();
    await using store = await storage.open(AGENT_A, TEN_SECONDS);
    await using same = await otherApartOn(storage, AGENT_A);
    await using another = await otherApartOn(storage);
    expect(await store.list("sliceAdded")).toEqual([]);
    for (const [at, other] of [same, another, same, another].entries()) {
      expect(await (await other.begin("write")).ended).toEqual(DONE);
      expect(await store.list("sliceAdded")).toHaveLength(at + 1);
    }
  });

  it("lists an author's facts whose first dalbo came after it was opened, and had listed", async () => {
    const storage = await fresh();
    await using store = await storage.open(AGENT_A, TEN_SECONDS);
    expect(await store.list("sliceAdded")).toEqual([]);
    await using other = await otherApartOn(storage);
    expect(await (await other.begin("write")).ended).toEqual(DONE);
    expect(await store.list("sliceAdded")).toHaveLength(1);
  });

  // The other's file stays open, so SQLite's `-wal` holds its write: the look at the store's version
  // reads that, and a connection it left open would hold the store's own open to what was there then.
  it("looks at a store another has open and has written to, then opens it and writes", async () => {
    const storage = await fresh();
    await using other = await otherOn(storage);
    expect(await (await other.begin("write")).ended).toEqual(DONE);
    await using store = await storage.open(AGENT_A, TEN_SECONDS);
    await store.write([slice("after the look")]);
    expect(await store.list("sliceAdded")).toHaveLength(2);
  });
};

/** A list begun while another's write is partway: what THROWN_BODY says apart, a list waits for. */
const readingDuringAWrite = (kind: SharedStore, fresh: Fresh): void => {
  if (THROWN_BODY[kind] !== "differs") {
    it("lets another list during a write, giving what was there before it or after", async () => {
      const storage = await fresh();
      await using store = await storage.open(AGENT_A, TEN_SECONDS);
      await using other = await otherOn(storage);
      const how = await store.exclusive(async () => {
        await store.write([slice("partway")]);
        return (await other.begin("list")).ended;
      });
      expect([
        { is: "listed", count: 0 },
        { is: "listed", count: 1 },
      ]).toContainEqual(how);
    });
    return;
  }

  it("has another's list wait for a write partway: past its wait it's StoreLocked", async () => {
    const storage = await fresh();
    await using store = await storage.open(AGENT_A, TEN_SECONDS);
    await using other = await otherOn(storage, SHORT);
    const how = await store.exclusive(async () => {
      await store.write([slice("partway")]);
      return (await other.begin("list")).ended;
    });
    expect(how).toEqual(LOCKED);
  });

  it("gives another's list, begun during a write, the whole of it once it's done", async () => {
    const storage = await fresh();
    await using store = await storage.open(AGENT_A, TEN_SECONDS);
    await using other = await otherOn(storage);
    const { ended } = await store.exclusive(async () => {
      await store.write([slice("partway")]);
      return other.begin("list");
    });
    expect(await ended).toEqual({ is: "listed", count: 1 });
  });
};

/** Every case with another dalbo. */
export const withAnother = (kind: SharedStore, fresh: Fresh): void => {
  holdingOthersOff(fresh);
  seeingOthers(fresh);
  readingDuringAWrite(kind, fresh);
};
