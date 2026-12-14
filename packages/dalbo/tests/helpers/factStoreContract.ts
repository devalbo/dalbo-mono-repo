import { describe, expect, it } from "vitest";
import type { DalboFacts, FactId, FactType } from "../../src/facts/schema.ts";
import { type Agent, agentSchema } from "../../src/facts/sliceSchema.ts";
import { type Batches, type FactStore } from "../../src/facts/store.ts";
import { keepingRows, keepingRefused } from "./factStoreKeeping.ts";
import { idOf } from "./idOf.ts";
import { sliceFact, sliceStartedFact, sliceUpdateFact } from "./sliceFacts.ts";

/** Opens the store under test as an author, on the same storage each time within one test. */
export type OpenAs = (author: Agent) => Promise<FactStore<DalboFacts>>;

/** The stores the contract is run against. */
export type StoreName = "memory" | "sqlite" | "evolu" | "DevParityStore";

/** Makes the storage undo a refusal: what it refused, it takes again. */
export type Lift = () => Promise<void>;

/**
 * Fresh storage: how to open stores on it, and how to make it refuse every fact of a type from then
 * on, for stores opened after, a real fault where the store has one (slice-003a1, implementation,
 * chosen 7). SQLite: a trigger. Evolu: its folder read-only, its database being encrypted, so the
 * whole write is refused, not the type alone. The memory store: its `refusing` option. The pair:
 * SQLite's trigger.
 */
export interface Storage {
  readonly open: OpenAs;
  readonly refusing: (type: FactType<DalboFacts>) => Promise<Lift>;
}

/** Gives each test fresh storage. */
export type Fresh = () => Promise<Storage>;

/** What each store declares of its writes (store.ts, `Batches`). */
const BATCHES: Readonly<Record<StoreName, Batches>> = {
  memory: "all-or-none",
  sqlite: "all-or-none",
  evolu: "all-or-none",
  DevParityStore: "completable",
};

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
    const { open } = await fresh();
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
          id: idOf(slices[index] ?? {}),
          author: AGENT_A,
        })),
      ),
    );
    expect(byId(listedUpdates)).toEqual(
      byId(
        updates.map(({ type: _type, ...fields }, index) => ({
          ...fields,
          id: idOf(updates[index] ?? {}),
          author: AGENT_A,
        })),
      ),
    );
  });

  it("lists each type apart", async () => {
    const { open } = await fresh();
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
    const { open } = await fresh();
    const started = sliceStartedFact();
    const { type: _type, ...fields } = started;
    const listed = await using(await open(AGENT_A), async (store) => {
      await store.write([started]);
      return store.list("sliceStarted");
    });
    expect(listed).toEqual([{ ...fields, id: idOf(started), author: AGENT_A }]);
  });
};

const writingOnce = (fresh: Fresh) => {
  it("writes a fact once, however often it's given", async () => {
    const { open } = await fresh();
    await using(await open(AGENT_A), async (store) => {
      expect(await store.write([sliceFact(), sliceFact()])).toEqual({
        written: 1,
        skipped: 1,
        ids: new Set([idOf(sliceFact())]),
      });
      const renamed = sliceFact({ name: "renamed" });
      // The ids it added, so a command says each fact new or already there (slice-003a1, chosen 4).
      expect(await store.write([sliceFact(), renamed])).toEqual({
        written: 1,
        skipped: 1,
        ids: new Set([idOf(renamed)]),
      });
      expect(await store.write([])).toEqual({ written: 0, skipped: 0, ids: new Set() });
      expect(await store.list("slice")).toHaveLength(2);
    });
  });

  it("keeps facts once the store is closed and opened again", async () => {
    const { open } = await fresh();
    await using(await open(AGENT_A), (store) => store.write([sliceFact()]));
    const listed = await using(await open(AGENT_A), (store) => store.list("slice"));
    expect(listed.map((row) => row.id)).toEqual([idOf(sliceFact())]);
  });

  it("runs an exclusive body, keeping what it writes and handing back what it gives", async () => {
    const { open } = await fresh();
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
    const { open } = await fresh();
    await using(await open(AGENT_A), (store) => store.write([sliceFact()]));
    await using(await open(AGENT_B), (store) => store.write([sliceFact({ slice: "slice-002" })]));
    const listed = await using(await open(AGENT_C), (store) => store.list("slice"));
    expect(listed.map(({ slice, author }) => `${slice} by ${String(author)}`).toSorted()).toEqual([
      "slice-001 by agent-a",
      "slice-002 by agent-b",
    ]);
  });

  it("keeps a fact two authors both wrote once, with the first author", async () => {
    const { open } = await fresh();
    await using(await open(AGENT_A), (store) => store.write([sliceFact()]));
    const second = await using(await open(AGENT_B), (store) => store.write([sliceFact()]));
    expect(second).toMatchObject({ written: 0, skipped: 1 });
    const listed = await using(await open(AGENT_C), (store) => store.list("slice"));
    expect(listed.map((row) => row.author)).toEqual(["agent-a"]);
  });
};

/**
 * A write whose second fact's type the storage refuses (slice-003a1, Design 3, V5 to V9): refused,
 * under `exclusive` and outside it, none of its facts listed; then, the refusal lifted, a write
 * kept. The body under `exclusive` returns the refusal, not throws, as `signAndWriteWith`'s does,
 * so the lock's end commits what's kept.
 */
const allOrNone = (name: StoreName, fresh: Fresh) => {
  it("declares its batches", async () => {
    const { open } = await fresh();
    await using(await open(AGENT_A), (store) => {
      expect(store.batches).toBe(BATCHES[name]);
      return Promise.resolve();
    });
  });

  it.each([
    [
      "outside exclusive",
      (_store: FactStore<DalboFacts>, write: () => Promise<unknown>) => write(),
    ],
    [
      "under exclusive",
      (store: FactStore<DalboFacts>, write: () => Promise<unknown>) =>
        store.exclusive(() => write()),
    ],
  ] as const)("keeps none of a write refused partway, %s", async (_where, within) => {
    const { open, refusing } = await fresh();
    const lift = await refusing("sliceUpdate");
    await using(await open(AGENT_A), async (store) => {
      const refused = await within(store, () =>
        store.write([sliceFact(), sliceUpdateFact()]).then(
          () => null,
          (error: unknown) => error,
        ),
      );
      expect(refused).toBeInstanceOf(Error);
      expect(await store.list("slice")).toEqual([]);
      expect(await store.list("sliceUpdate")).toEqual([]);
    });
    await lift();
    await using(await open(AGENT_A), async (store) => {
      expect(await store.write([sliceFact()])).toMatchObject({ written: 1 });
      expect(await store.list("slice")).toHaveLength(1);
    });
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
    describe("keeping rows with an id and an author (slice-003a2a, Design 2)", () => {
      keepingRows(name, fresh);
      keepingRefused(fresh);
    });
    describe("authors", () => {
      sharingBetweenAuthors(fresh);
    });
    describe("batches, all or none", () => {
      allOrNone(name, fresh);
    });
  });
};
