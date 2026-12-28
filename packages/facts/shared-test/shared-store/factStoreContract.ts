import { describe, expect, it } from "vitest";
import type { DalboFacts, FactId } from "#src/schema.ts";
import { agentSchema } from "#src/sliceSchema.ts";
import type { Batches, FactStore } from "#src/stores/store.ts";
import { AGENT_A, AGENT_B, refusalOf } from "./cases.ts";
import { withAnother } from "./holding.ts";
import { writingAlone } from "./writes.ts";
import { keepingRows, keepingRefused } from "./keeping.ts";
import { idOf } from "#shared-test/rows/idOf.ts";
import {
  sliceAddedFact,
  sliceStartedOnBranchFact,
  stateSetFact,
} from "#shared-test/rows/sliceFacts.ts";
import { TEN_SECONDS } from "#src/stores/lockWait.ts";
import {
  type FreshStorage,
  HOLDS,
  type SharedStorage,
  type SharedStore,
} from "./sharedStore.contract.ts";

/** Fresh storage of one kind of store, for each test. */
export type Fresh = () => Promise<SharedStorage>;

/** What each store declares of its writes (store.ts, `Batches`): more than one kept together is completed by a copy. */
const batchesOf = (store: SharedStore): Batches =>
  store === "memory" || HOLDS[store].length === 1 ? "all-or-none" : "completable";

const using = async <T>(
  store: FactStore<DalboFacts>,
  body: (store: FactStore<DalboFacts>) => Promise<T>,
): Promise<T> => {
  try {
    return await body(store);
  } finally {
    await store[Symbol.asyncDispose]();
  }
};

const AGENT_C = agentSchema.parse("agent-c");

/** Rows in the order of their ids, so two lists can be compared whatever order a store gave. */
const byId = <R extends { readonly id: FactId }>(rows: readonly R[]): readonly R[] =>
  rows.toSorted((a, b) => a.id.localeCompare(b.id));

/** Facts as they're listed once agent A has written them. */
const rowsByA = <F extends { readonly type: unknown }>(facts: readonly F[]) =>
  facts.map((fact) => {
    const { type: _type, ...fields } = fact;
    return { ...fields, id: idOf(fact, AGENT_A), author: AGENT_A };
  });

const writingAndReading = (fresh: Fresh) => {
  it("keeps every field of a slice and its states, nulls too, with each one's id and author", async () => {
    const { open } = await fresh();
    const slices = [
      sliceAddedFact(),
      sliceAddedFact({ sliceId: "slice-001a", parentSliceId: "slice-001" }),
    ];
    const states = [
      stateSetFact(),
      stateSetFact({ sliceState: "planned", note: "waiting on devalbo" }),
    ];
    const [listedSlices, listedStates] = await using(
      await open(AGENT_A, TEN_SECONDS),
      async (store) => {
        expect(await store.write([...slices, ...states])).toMatchObject({ written: 4, skipped: 0 });
        return [await store.list("sliceAdded"), await store.list("sliceStateSet")] as const;
      },
    );
    expect(byId(listedSlices)).toEqual(byId(rowsByA(slices)));
    expect(byId(listedStates)).toEqual(byId(rowsByA(states)));
  });

  it("lists each kind apart", async () => {
    const { open } = await fresh();
    await using(await open(AGENT_A, TEN_SECONDS), async (store) => {
      await store.write([
        sliceAddedFact(),
        stateSetFact(),
        stateSetFact({ sliceState: "dropped" }),
        sliceStartedOnBranchFact(),
      ]);
      expect(await store.list("sliceAdded")).toHaveLength(1);
      expect(await store.list("sliceStateSet")).toHaveLength(2);
      expect(await store.list("sliceStartedOnBranch")).toHaveLength(1);
    });
  });
};

const writingAStart = (fresh: Fresh) => {
  it("keeps every field of a slice's start", async () => {
    const { open } = await fresh();
    const started = sliceStartedOnBranchFact();
    const { type: _type, ...fields } = started;
    const listed = await using(await open(AGENT_A, TEN_SECONDS), async (store) => {
      await store.write([started]);
      return store.list("sliceStartedOnBranch");
    });
    expect(listed).toEqual([{ ...fields, id: idOf(started, AGENT_A), author: AGENT_A }]);
  });
};

const writingOnce = (fresh: Fresh) => {
  it("writes a fact once, however often it's given", async () => {
    const { open } = await fresh();
    await using(await open(AGENT_A, TEN_SECONDS), async (store) => {
      expect(await store.write([sliceAddedFact(), sliceAddedFact()])).toEqual({
        written: 1,
        skipped: 1,
        ids: new Set([idOf(sliceAddedFact(), AGENT_A)]),
      });
      const renamed = sliceAddedFact({ sliceName: "renamed" });
      // The ids it added, so a command says each fact new or already there (slice-003a1, chosen 4).
      expect(await store.write([sliceAddedFact(), renamed])).toEqual({
        written: 1,
        skipped: 1,
        ids: new Set([idOf(renamed, AGENT_A)]),
      });
      expect(await store.write([])).toEqual({ written: 0, skipped: 0, ids: new Set() });
      expect(await store.list("sliceAdded")).toHaveLength(2);
    });
  });

  it("keeps facts once the store is closed and opened again", async () => {
    const { open } = await fresh();
    await using(await open(AGENT_A, TEN_SECONDS), (store) => store.write([sliceAddedFact()]));
    const listed = await using(await open(AGENT_A, TEN_SECONDS), (store) =>
      store.list("sliceAdded"),
    );
    expect(listed.map((row) => row.id)).toEqual([idOf(sliceAddedFact(), AGENT_A)]);
  });

  it("runs an exclusive body, keeping what it writes and handing back what it gives", async () => {
    const { open } = await fresh();
    await using(await open(AGENT_A, TEN_SECONDS), async (store) => {
      const result = await store.exclusive(async () => {
        await store.write([sliceAddedFact()]);
        return (await store.list("sliceAdded")).length;
      });
      expect(result).toBe(1);
      expect(await store.list("sliceAdded")).toHaveLength(1);
    });
  });
};

const sharingBetweenAuthors = (fresh: Fresh) => {
  it("shows each author the others' facts, each with its own author", async () => {
    const { open } = await fresh();
    await using(await open(AGENT_A, TEN_SECONDS), (store) => store.write([sliceAddedFact()]));
    await using(await open(AGENT_B, TEN_SECONDS), (store) =>
      store.write([sliceAddedFact({ sliceId: "slice-002" })]),
    );
    const listed = await using(await open(AGENT_C, TEN_SECONDS), (store) =>
      store.list("sliceAdded"),
    );
    expect(
      listed.map(({ sliceId, author }) => `${sliceId} by ${String(author)}`).toSorted(),
    ).toEqual(["slice-001 by agent-a", "slice-002 by agent-b"]);
  });

  it("keeps the same words by two authors as two rows, each its author's (Design 3)", async () => {
    const { open } = await fresh();
    await using(await open(AGENT_A, TEN_SECONDS), (store) => store.write([sliceAddedFact()]));
    const second = await using(await open(AGENT_B, TEN_SECONDS), (store) =>
      store.write([sliceAddedFact()]),
    );
    expect(second).toMatchObject({ written: 1, skipped: 0 });
    const listed = await using(await open(AGENT_C, TEN_SECONDS), (store) =>
      store.list("sliceAdded"),
    );
    expect(byId(listed).map(({ id, author }) => [id, author])).toEqual(
      byId([
        { id: idOf(sliceAddedFact(), AGENT_A), author: AGENT_A },
        { id: idOf(sliceAddedFact(), AGENT_B), author: AGENT_B },
      ]).map(({ id, author }) => [id, author]),
    );
  });
};

/** The two places a command writes from. */
const WHERE: readonly (readonly [
  where: unknown,
  writing: (store: FactStore<DalboFacts>, write: () => Promise<unknown>) => Promise<unknown>,
])[] = [
  ["outside exclusive", (_store, write) => write()],
  ["under exclusive", (store, write) => store.exclusive(write)],
];

/**
 * A write whose second fact's type the storage refuses (slice-003a1, Design 3, V5 to V9): refused,
 * under `exclusive` and outside it, none of its facts listed; then, the refusal lifted, a write kept
 * by the store that was refused, and by one opened after. The body under `exclusive` returns the
 * refusal, not throws, as `signAndWriteWith`'s does, so the lock's end commits what's kept.
 */
const allOrNone = (kind: SharedStore, fresh: Fresh) => {
  it("declares its batches", async () => {
    const { open } = await fresh();
    await using(await open(AGENT_A, TEN_SECONDS), (store) => {
      expect(store.batches).toBe(batchesOf(kind));
      return Promise.resolve();
    });
  });

  it.each(WHERE)("keeps none of a write refused partway, %s", async (_where, within) => {
    const { open, refusing } = await fresh();
    await using(await open(AGENT_A, TEN_SECONDS), async (store) => {
      const lift = await refusing("sliceStateSet");
      const refused = await within(store, () =>
        refusalOf(store.write([sliceAddedFact(), stateSetFact()])),
      );
      expect(refused).toBeInstanceOf(Error);
      expect(await store.list("sliceAdded")).toEqual([]);
      expect(await store.list("sliceStateSet")).toEqual([]);
      await lift();
      expect(await store.write([sliceAddedFact()])).toMatchObject({ written: 1 });
    });
    await using(await open(AGENT_A, TEN_SECONDS), async (store) => {
      expect(await store.write([stateSetFact()])).toMatchObject({ written: 1 });
      expect(await store.list("sliceAdded")).toHaveLength(1);
    });
  });
};

/**
 * What every FactStore does (store.ts), one set of cases run on each of `stores`, its storage given:
 * as a command opens it in dalbo-store-tests (slice-031a), by its own
 * maker in a store's package (slice-031b). Each kind has a test file of its own, so they run beside each other.
 */
export const factStoreContract = (
  freshStorage: FreshStorage,
  ...stores: readonly SharedStore[]
): void => {
  describe.each(stores)("%s: the FactStore contract", (kind) => {
    const fresh: Fresh = () => freshStorage(kind);
    describe("writing and reading", () => {
      writingAndReading(fresh);
      writingAStart(fresh);
    });
    describe("writing once", () => {
      writingOnce(fresh);
    });
    describe("keeping rows with an id and an author (slice-003a2a, Design 2)", () => {
      keepingRows(kind, fresh);
      keepingRefused(fresh);
    });
    describe("authors", () => {
      sharingBetweenAuthors(fresh);
    });
    describe("batches, all or none", () => {
      allOrNone(kind, fresh);
      writingAlone(kind, fresh);
    });
    // No other process can open the memory store.
    if (kind !== "memory") {
      // Its tests start another, and a test that starts a program has a minute at least (slice-031h).
      describe("beside another dalbo", { timeout: 60_000 }, () => {
        withAnother(kind, fresh);
      });
    }
  });
};
