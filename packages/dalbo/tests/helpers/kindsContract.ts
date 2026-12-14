import { describe, expect, it } from "vitest";
import { KINDS, type Kinds } from "../../src/facts/kinds/all.ts";
import { ROW_KINDS } from "../../src/facts/kinds/lists.ts";
import { type Agent, agentSchema } from "../../src/facts/sliceSchema.ts";
import type { FactStore } from "../../src/facts/store.ts";
import { factFrom, factOf } from "./kindFacts.ts";
import { emptyRawOf, fullRawOf } from "./kindRowsFilled.ts";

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

/** Rows as text, sorted, without their ids: two lists the same whatever order a store gave. */
const rowsOf = (rows: readonly object[]): readonly string[] =>
  rows.map(({ id: _id, ...row }: { readonly id?: unknown }) => JSON.stringify(row)).toSorted();

/** A kind's rows as written: full, and empty, once each where the two are one. */
const writtenOf = (kind: keyof Kinds): readonly string[] =>
  [
    ...new Set(
      [fullRawOf(kind), emptyRawOf(kind)].map((raw) =>
        JSON.stringify({ ...KINDS[kind].parse(raw), author: AGENT }),
      ),
    ),
  ].toSorted();

/** Rows each refused by its schema (V2): a field it hasn't got, a value off its enum, a kind wrong. */
const refusedFacts = () => [
  Object.assign(factOf("sliceAdded"), { stray: "x" }),
  Object.assign(factOf("runEnded"), { runOutcome: "won" }),
  Object.assign(factOf("runEnded"), { durationMs: "ten" }),
  Object.assign(factOf("runStarted"), { cacheIgnored: 1 }),
];

const keepingEvery = (fresh: () => Promise<OpenKinds>) => {
  it("writes a row of each kind, full and empty, and lists each as it was written (V1)", async () => {
    const open = await fresh();
    const facts = ROW_KINDS.flatMap((kind) => [
      factFrom(kind, fullRawOf(kind)),
      factFrom(kind, emptyRawOf(kind)),
    ]);
    await using(await open(AGENT), async (store) => {
      expect((await store.write(facts)).written).toBe(
        ROW_KINDS.filter((kind) => writtenOf(kind).length === 2).length + 36,
      );
    });
    await using(await open(AGENT), async (store) => {
      for (const kind of ROW_KINDS) {
        expect(rowsOf(await store.list(kind)), kind).toEqual(writtenOf(kind));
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
      expect(started.filter((row) => row.cacheIgnored)).toHaveLength(1);
      expect(started.filter((row) => !row.cacheIgnored)).toHaveLength(1);
      expect(await store.list("runEnded")).toEqual([
        expect.objectContaining({ durationMs: 0, savedByCacheMs: 0 }),
      ]);
    });
  });
};

const refusingEach = (fresh: () => Promise<OpenKinds>) => {
  it.each(refusedFacts().map((fact, at) => [at, fact] as const))(
    "refuses row %i its schema refuses, keeping none of the write and the rows there as they were (V2)",
    async (_at, bad) => {
      const open = await fresh();
      await using(await open(AGENT), async (store) => {
        await store.write([factOf("agentAdded")]);
        await expect(store.write([factOf("repoNamed"), bad])).rejects.toThrow(Error);
        expect(await store.list("repoNamed")).toEqual([]);
        expect(await store.list("agentAdded")).toHaveLength(1);
      });
    },
  );
};

/**
 * What a store does under the 36 kinds (slice-003a2a, part 4): a row of each written, and listed as
 * it was written, its whole numbers, its yes or no and its nulls too; a row its schema refuses
 * refused, and nothing of its write kept.
 */
export const kindsContract = (name: string, fresh: () => Promise<OpenKinds>): void => {
  describe(`${name}: under the 36 kinds (slice-003a2a, part 4)`, () => {
    keepingEvery(fresh);
    refusingEach(fresh);
  });
};
