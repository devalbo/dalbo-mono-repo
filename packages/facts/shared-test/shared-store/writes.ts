import { expect, it } from "vitest";
import { ROW_KINDS } from "../../src/kinds/lists.ts";
import { ValueUnknown } from "#src/kinds/repoLists/repoLists.ts";
import { TEN_SECONDS } from "../../src/stores/lockWait.ts";
import type { DalboFacts } from "../../src/schema.ts";
import type { FactStore } from "../../src/stores/store.ts";
import { sliceAddedFact, stateSetFact } from "../rows/sliceFacts.ts";
import { AGENT_A, refusalOf, slice } from "./cases.ts";
import type { Fresh } from "./factStoreContract.ts";
import { type SharedStore, THROWN_BODY, type ThrownBody } from "./sharedStore.contract.ts";

/** What one dalbo's write leaves, whole or refused, and a body's (slice-031a). */

const refusingWhatItDoesntWrite = (fresh: Fresh): void => {
  it("refuses to write a fact its kind's schema refuses, keeping none", async () => {
    const { open } = await fresh();
    await using store = await open(AGENT_A, TEN_SECONDS);
    const bad = Object.assign(sliceAddedFact({ sliceName: "bad" }), { sliceId: "not a slice id" });
    expect(await refusalOf(store.write([sliceAddedFact(), bad]))).toBeInstanceOf(Error);
    expect(await store.list("sliceAdded")).toEqual([]);
  });

  it("refuses to write a word off the repo's lists, keeping none", async () => {
    const { open } = await fresh();
    await using store = await open(AGENT_A, TEN_SECONDS);
    const unlisted = stateSetFact({ sliceState: "frobbed" });
    expect(await refusalOf(store.write([sliceAddedFact(), unlisted]))).toBeInstanceOf(ValueUnknown);
    expect(await store.list("sliceAdded")).toEqual([]);
    expect(await store.list("sliceStateSet")).toEqual([]);
  });
};

const writingWhole = (fresh: Fresh): void => {
  it("lists every kind empty in a new store", async () => {
    const { open } = await fresh();
    await using store = await open(AGENT_A, TEN_SECONDS);
    for (const kind of ROW_KINDS) {
      expect(await store.list(kind), kind).toEqual([]);
    }
  });

  // About one slice: the JSON store keeps each slice's in files of its own.
  it("keeps every fact of a big write", async () => {
    const { open } = await fresh();
    await using store = await open(AGENT_A, TEN_SECONDS);
    const states = Array.from({ length: 500 }, (_, at) => stateSetFact({ note: `state ${at}` }));
    expect(await store.write(states)).toMatchObject({ written: 500 });
    expect(await store.list("sliceStateSet")).toHaveLength(500);
  });
};

/** The names of the slices listed, in order of their letters. */
const names = async (store: FactStore<DalboFacts>): Promise<readonly string[]> =>
  (await store.list("sliceAdded")).map(({ sliceName }) => String(sliceName)).toSorted();

const refusedWithinABody = (kind: SharedStore, fresh: Fresh): void => {
  it("keeps the other writes of a body one of whose writes is refused", async () => {
    const { open, refusing } = await fresh();
    await using store = await open(AGENT_A, TEN_SECONDS);
    // SQLite's trigger can't be planted inside, where it meets the body's own lock, and refuses its
    // one type alone; a folder read only refuses every write, so it's put on for the one.
    const planted = kind === "sqlite" ? await refusing("sliceStateSet") : null;
    await store.exclusive(async () => {
      await store.write([slice("first")]);
      const lift = planted === null ? await refusing("sliceStateSet") : null;
      expect(await refusalOf(store.write([slice("refused"), stateSetFact()]))).toBeInstanceOf(
        Error,
      );
      await lift?.();
      await store.write([slice("last")]);
    });
    await planted?.();
    expect(await names(store)).toEqual(["first", "last"]);
  });
};

/** What a list gives after a body that threw, as THROWN_BODY says it. */
const leftBy = async (store: FactStore<DalboFacts>): Promise<ThrownBody> => {
  try {
    return (await store.list("sliceAdded")).length === 0 ? "undone" : "kept";
  } catch (error) {
    if (error instanceof Error && error.constructor.name === "StoreParityError") return "differs";
    throw error;
  }
};

const throwingAfterAWrite = (kind: SharedStore, fresh: Fresh): void => {
  it(`leaves what a body wrote before it threw ${THROWN_BODY[kind]}, and throws what it threw`, async () => {
    const { open } = await fresh();
    await using store = await open(AGENT_A, TEN_SECONDS);
    const thrown = new Error("the body's own");
    const refusal = await refusalOf(
      store.exclusive(async () => {
        await store.write([sliceAddedFact()]);
        throw thrown;
      }),
    );
    expect(refusal).toBe(thrown);
    expect(await leftBy(store)).toBe(THROWN_BODY[kind]);
  });
};

/** A write's cases, on one dalbo alone. */
export const writingAlone = (kind: SharedStore, fresh: Fresh): void => {
  refusingWhatItDoesntWrite(fresh);
  writingWhole(fresh);
  refusedWithinABody(kind, fresh);
  throwingAfterAWrite(kind, fresh);
};
