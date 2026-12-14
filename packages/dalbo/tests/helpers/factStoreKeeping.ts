import { expect, it } from "vitest";
import type { DalboFacts } from "../../src/facts/schema.ts";
import { agentSchema } from "../../src/facts/sliceSchema.ts";
import type { FactStore } from "../../src/facts/store.ts";
import type { Fresh, StoreName } from "./factStoreContract.ts";
import { idOf } from "./idOf.ts";
import { sliceFact, sliceUpdateFact } from "./sliceFacts.ts";

/**
 * The FactStore contract's `keep` (slice-003a2a, Design 2), run with the rest of it by
 * `factStoreContract`: rows that have an id and an author already, kept as given.
 */

const AGENT_A = agentSchema.parse("agent-a");
const AGENT_B = agentSchema.parse("agent-b");

/** An id other than the fact's own, as a row brought from elsewhere may carry. */
const GIVEN = idOf(sliceFact({ name: "where the id came from" }));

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

/** The stores that keep another author's rows: SQLite's. Evolu, and so the pair, keep only their own. */
const KEEPS_ANY_AUTHORS: Readonly<Record<StoreName, boolean>> = {
  memory: true,
  sqlite: true,
  evolu: false,
  DevParityStore: false,
};

export const keepingRows = (name: StoreName, fresh: Fresh): void => {
  it("keeps rows with the ids and authors given, and a row whose id is held is left alone", async () => {
    const { open } = await fresh();
    await using(await open(AGENT_A), async (store) => {
      const row = { id: GIVEN, author: AGENT_A, fact: sliceFact() };
      expect(await store.keep([row])).toEqual({ written: 1, skipped: 0, ids: new Set([GIVEN]) });
      const other = { ...row, fact: sliceFact({ name: "another, under the same id" }) };
      expect(await store.keep([row, other])).toEqual({ written: 0, skipped: 2, ids: new Set() });
      const { type: _type, ...fields } = sliceFact();
      expect(await store.list("slice")).toEqual([{ ...fields, id: GIVEN, author: AGENT_A }]);
    });
  });

  it(`${KEEPS_ANY_AUTHORS[name] ? "keeps" : "refuses"} another author's row`, async () => {
    const { open } = await fresh();
    await using(await open(AGENT_A), async (store) => {
      const theirs = store.keep([{ id: GIVEN, author: AGENT_B, fact: sliceFact() }]);
      if (KEEPS_ANY_AUTHORS[name]) {
        expect(await theirs).toMatchObject({ written: 1 });
        expect((await store.list("slice")).map((row) => row.author)).toEqual([AGENT_B]);
      } else {
        await expect(theirs).rejects.toThrow(Error);
        expect(await store.list("slice")).toEqual([]);
      }
    });
  });
};

/** What a store refuses to keep, keeping none. */
export const keepingRefused = (fresh: Fresh): void => {
  it("refuses a row its kind's schema refuses, keeping none", async () => {
    const { open } = await fresh();
    await using(await open(AGENT_A), async (store) => {
      const bad = Object.assign(sliceFact({ name: "bad" }), { slice: "not a slice id" });
      const kept = store.keep([
        { id: idOf(sliceFact()), author: AGENT_A, fact: sliceFact() },
        { id: GIVEN, author: AGENT_A, fact: bad },
      ]);
      await expect(kept).rejects.toThrow(Error);
      expect(await store.list("slice")).toEqual([]);
    });
  });

  it("keeps none of a keep refused partway", async () => {
    const { open, refusing } = await fresh();
    await refusing("sliceUpdate");
    await using(await open(AGENT_A), async (store) => {
      const kept = store.keep([
        { id: idOf(sliceFact()), author: AGENT_A, fact: sliceFact() },
        { id: idOf(sliceUpdateFact()), author: AGENT_A, fact: sliceUpdateFact() },
      ]);
      await expect(kept).rejects.toThrow(Error);
      expect(await store.list("slice")).toEqual([]);
    });
  });
};
