import { describe, expect, it } from "vitest";
import type { Kinds } from "../../src/facts/kinds/all.ts";
import { ROW_KINDS } from "../../src/facts/kinds/lists.ts";
import { type Agent, agentSchema } from "../../src/facts/sliceSchema.ts";
import type { FactStore } from "../../src/facts/store.ts";
import { factOf } from "./kindFacts.ts";
import { rowOf } from "./kindRows.ts";

/** Opens a store under the kinds, as an author, on the same storage each time within one test. */
export type OpenKinds = (author: Agent) => Promise<FactStore<Kinds>>;

const AGENT = agentSchema.parse("agent-a");

const using = async (store: FactStore<Kinds>, body: (store: FactStore<Kinds>) => Promise<void>) => {
  try {
    await body(store);
  } finally {
    await store.close();
  }
};

/**
 * What a store does under the 36 kinds (slice-003a2a, part 4): a row of each written, and listed as
 * it was written, its whole numbers, its yes or no and its nulls too.
 */
export const kindsContract = (name: string, fresh: () => Promise<OpenKinds>): void => {
  describe(`${name}: under the 36 kinds (slice-003a2a, part 4)`, () => {
    it("writes a row of each kind, and lists each as it was written", async () => {
      const open = await fresh();
      await using(await open(AGENT), async (store) => {
        const written = await store.write(ROW_KINDS.map((kind) => factOf(kind)));
        expect(written).toMatchObject({ written: 36 });
      });
      await using(await open(AGENT), async (store) => {
        for (const kind of ROW_KINDS) {
          const listed = (await store.list(kind)).map(({ id: _id, ...row }) => row);
          expect(listed, kind).toEqual([{ ...rowOf(kind), author: AGENT }]);
        }
      });
    });

    it("keeps yes and no, and a whole number at its least, apart", async () => {
      const open = await fresh();
      const facts = [
        factOf("runStarted", { cacheIgnored: true }),
        factOf("runStarted", { cacheIgnored: false }),
        factOf("runEnded", { durationMs: 0, savedByCacheMs: 0 }),
      ];
      await using(await open(AGENT), async (store) => {
        expect(await store.write(facts)).toMatchObject({ written: 3 });
        const started = await store.list("runStarted");
        expect(
          started.map((row) => row.cacheIgnored).toSorted((a, b) => Number(a) - Number(b)),
        ).toEqual([false, true]);
        expect(await store.list("runEnded")).toEqual([
          expect.objectContaining({ durationMs: 0, savedByCacheMs: 0 }),
        ]);
      });
    });
  });
};
