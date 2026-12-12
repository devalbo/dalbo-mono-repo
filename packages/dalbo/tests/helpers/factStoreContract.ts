import { describe, expect, it } from "vitest";
import type { DalboFacts, FactId } from "../../src/facts/schema.ts";
import { type Agent, agentSchema } from "../../src/facts/sliceSchema.ts";
import { type FactStore, factId } from "../../src/facts/store.ts";
import { sliceFact, sliceStartedFact, sliceUpdateFact } from "./sliceFacts.ts";

/** Opens the store under test as an author, on the same storage each time within one test. */
export type OpenAs = (author: Agent) => Promise<FactStore<DalboFacts>>;

/** The stores the contract is run against. */
export type StoreName = "memory" | "sqlite" | "evolu" | "DevParityStore";

/** Gives each test fresh storage and the way to open stores on it. */
export type Fresh = () => Promise<OpenAs>;

const using = async <T>(
  store: FactStore<DalboFacts>,
  body: (store: FactStore<DalboFacts>) => Promise<T>,
): Promise<T> => {
  try {
    return await body(store);
  } finally {
    await store.close();
  }
};

const AGENT_A = agentSchema.parse("agent-a");
const AGENT_B = agentSchema.parse("agent-b");
const AGENT_C = agentSchema.parse("agent-c");

/** Rows in the order of their ids, so two lists can be compared whatever order a store gave. */
const byId = <R extends { readonly id: FactId }>(rows: readonly R[]): readonly R[] =>
  rows.toSorted((a, b) => a.id.localeCompare(b.id));

const writingAndReading = (fresh: Fresh) => {
  it("keeps every field of a slice and its changes, nulls too, with each one's id and author", async () => {
    const open = await fresh();
    const slices = [
      sliceFact(),
      sliceFact({ slice: "slice-001a", parent: "slice-001", plan: null }),
    ];
    const updates = [
      sliceUpdateFact(),
      sliceUpdateFact({ state: null, owner: null, note: "waiting on devalbo" }),
    ];
    const [listedSlices, listedUpdates] = await using(await open(AGENT_A), async (store) => {
      expect(await store.write([...slices, ...updates])).toMatchObject({ written: 4, skipped: 0 });
      return [await store.list("slice"), await store.list("sliceUpdate")] as const;
    });
    expect(byId(listedSlices)).toEqual(
      byId(
        slices.map(({ type: _type, ...fields }, index) => ({
          ...fields,
          id: factId(slices[index] ?? {}),
          author: AGENT_A,
        })),
      ),
    );
    expect(byId(listedUpdates)).toEqual(
      byId(
        updates.map(({ type: _type, ...fields }, index) => ({
          ...fields,
          id: factId(updates[index] ?? {}),
          author: AGENT_A,
        })),
      ),
    );
  });

  it("lists each type apart", async () => {
    const open = await fresh();
    await using(await open(AGENT_A), async (store) => {
      await store.write([
        sliceFact(),
        sliceUpdateFact(),
        sliceUpdateFact({ state: "dropped" }),
        sliceStartedFact(),
      ]);
      expect(await store.list("slice")).toHaveLength(1);
      expect(await store.list("sliceUpdate")).toHaveLength(2);
      expect(await store.list("sliceStarted")).toHaveLength(1);
    });
  });
};

const writingAStart = (fresh: Fresh) => {
  it("keeps every field of a slice's start, the two-word ones too", async () => {
    const open = await fresh();
    const started = sliceStartedFact();
    const { type: _type, ...fields } = started;
    const listed = await using(await open(AGENT_A), async (store) => {
      await store.write([started]);
      return store.list("sliceStarted");
    });
    expect(listed).toEqual([{ ...fields, id: factId(started), author: AGENT_A }]);
  });
};

const writingOnce = (fresh: Fresh) => {
  it("writes a fact once, however often it's given", async () => {
    const open = await fresh();
    await using(await open(AGENT_A), async (store) => {
      expect(await store.write([sliceFact(), sliceFact()])).toEqual({
        written: 1,
        skipped: 1,
        ids: new Set([factId(sliceFact())]),
      });
      const renamed = sliceFact({ name: "renamed" });
      // The ids it added, so a command says each fact new or already there (slice-003a1, chosen 4).
      expect(await store.write([sliceFact(), renamed])).toEqual({
        written: 1,
        skipped: 1,
        ids: new Set([factId(renamed)]),
      });
      expect(await store.write([])).toEqual({ written: 0, skipped: 0, ids: new Set() });
      expect(await store.list("slice")).toHaveLength(2);
    });
  });

  it("keeps facts once the store is closed and opened again", async () => {
    const open = await fresh();
    await using(await open(AGENT_A), (store) => store.write([sliceFact()]));
    const listed = await using(await open(AGENT_A), (store) => store.list("slice"));
    expect(listed.map((row) => row.id)).toEqual([factId(sliceFact())]);
  });

  it("runs an exclusive body, keeping what it writes and handing back what it gives", async () => {
    const open = await fresh();
    await using(await open(AGENT_A), async (store) => {
      const result = await store.exclusive(async () => {
        await store.write([sliceFact()]);
        return (await store.list("slice")).length;
      });
      expect(result).toBe(1);
      expect(await store.list("slice")).toHaveLength(1);
    });
  });
};

const sharingBetweenAuthors = (fresh: Fresh) => {
  it("shows each author the others' facts, each with its own author", async () => {
    const open = await fresh();
    await using(await open(AGENT_A), (store) => store.write([sliceFact()]));
    await using(await open(AGENT_B), (store) => store.write([sliceFact({ slice: "slice-002" })]));
    const listed = await using(await open(AGENT_C), (store) => store.list("slice"));
    expect(listed.map(({ slice, author }) => `${slice} by ${String(author)}`).toSorted()).toEqual([
      "slice-001 by agent-a",
      "slice-002 by agent-b",
    ]);
  });

  it("keeps a fact two authors both wrote once, with the first author", async () => {
    const open = await fresh();
    await using(await open(AGENT_A), (store) => store.write([sliceFact()]));
    const second = await using(await open(AGENT_B), (store) => store.write([sliceFact()]));
    expect(second).toMatchObject({ written: 0, skipped: 1 });
    const listed = await using(await open(AGENT_C), (store) => store.list("slice"));
    expect(listed.map((row) => row.author)).toEqual(["agent-a"]);
  });
};

/** What every FactStore does (store.ts), run against each implementation. */
export const factStoreContract = (name: StoreName, fresh: Fresh): void => {
  describe(`${name}: the FactStore contract`, () => {
    describe("writing and reading", () => {
      writingAndReading(fresh);
      writingAStart(fresh);
    });
    describe("writing once", () => {
      writingOnce(fresh);
    });
    describe("authors", () => {
      sharingBetweenAuthors(fresh);
    });
  });
};
