import { expect, it } from "vitest";
import type { DalboFacts } from "../../../src/facts/schema.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import type { FactStore } from "../../../src/facts/store.ts";
import type { Fresh } from "./factStoreContract.ts";
import { idOf } from "../idOf.ts";
import { sliceAddedFact, stateSetFact } from "../sliceFacts.ts";
import { TEN_SECONDS } from "../../../src/facts/lockWait.ts";
import { HOLDS } from "./realStores.ts";
import type { SharedStore } from "./sharedStore.contract.ts";

/**
 * The FactStore contract's `keep` (slice-003a2a, Design 2), run with the rest of it by
 * `factStoreContract`: rows that have an id and an author already, kept as given.
 */

const AGENT_A = agentSchema.parse("agent-a");
const AGENT_B = agentSchema.parse("agent-b");

/** An id other than the fact's own, as a row brought from elsewhere may carry. */
const GIVEN = idOf(sliceAddedFact({ sliceName: "where the id came from" }), AGENT_A);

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

/** Whether a store keeps another author's rows: SQLite's and the JSON store do. Evolu, alone or with others, only its own. */
const keepsAnyAuthors = (store: SharedStore): boolean =>
  store === "memory" || !HOLDS[store].includes("evolu");

export const keepingRows = (kind: SharedStore, fresh: Fresh): void => {
  it("keeps rows with the ids and authors given, and a row whose id is held is left alone", async () => {
    const { open } = await fresh();
    await using(await open(AGENT_A, TEN_SECONDS), async (store) => {
      const row = { id: GIVEN, author: AGENT_A, fact: sliceAddedFact() };
      expect(await store.keep([row])).toEqual({ written: 1, skipped: 0, ids: new Set([GIVEN]) });
      const other = { ...row, fact: sliceAddedFact({ sliceName: "another, under the same id" }) };
      expect(await store.keep([row, other])).toEqual({ written: 0, skipped: 2, ids: new Set() });
      const { type: _type, ...fields } = sliceAddedFact();
      expect(await store.list("sliceAdded")).toEqual([{ ...fields, id: GIVEN, author: AGENT_A }]);
    });
  });

  it(`${keepsAnyAuthors(kind) ? "keeps" : "refuses"} another author's row`, async () => {
    const { open } = await fresh();
    await using(await open(AGENT_A, TEN_SECONDS), async (store) => {
      const theirs = store.keep([{ id: GIVEN, author: AGENT_B, fact: sliceAddedFact() }]);
      if (keepsAnyAuthors(kind)) {
        expect(await theirs).toMatchObject({ written: 1 });
        expect((await store.list("sliceAdded")).map((row) => row.author)).toEqual([AGENT_B]);
      } else {
        await expect(theirs).rejects.toThrow(Error);
        expect(await store.list("sliceAdded")).toEqual([]);
      }
    });
  });
};

/** What a store refuses to keep, keeping none. */
export const keepingRefused = (fresh: Fresh): void => {
  it("refuses a row its kind's schema refuses, keeping none", async () => {
    const { open } = await fresh();
    await using(await open(AGENT_A, TEN_SECONDS), async (store) => {
      const bad = Object.assign(sliceAddedFact({ sliceName: "bad" }), {
        sliceId: "not a slice id",
      });
      const kept = store.keep([
        { id: idOf(sliceAddedFact(), AGENT_A), author: AGENT_A, fact: sliceAddedFact() },
        { id: GIVEN, author: AGENT_A, fact: bad },
      ]);
      await expect(kept).rejects.toThrow(Error);
      expect(await store.list("sliceAdded")).toEqual([]);
    });
  });

  it("keeps none of a keep refused partway", async () => {
    const { open, refusing } = await fresh();
    await using(await open(AGENT_A, TEN_SECONDS), async (store) => {
      const lift = await refusing("sliceStateSet");
      const kept = store.keep([
        { id: idOf(sliceAddedFact(), AGENT_A), author: AGENT_A, fact: sliceAddedFact() },
        { id: idOf(stateSetFact(), AGENT_A), author: AGENT_A, fact: stateSetFact() },
      ]);
      await expect(kept).rejects.toThrow(Error);
      expect(await store.list("sliceAdded")).toEqual([]);
      await lift();
    });
  });
};
