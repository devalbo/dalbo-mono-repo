import { describe, expect, it } from "vitest";
import { KINDS, type Kinds } from "../src/kinds/all.ts";
import { measureNameSchema, stageNameSchema } from "../src/kinds/brands.ts";
import { ROW_KINDS } from "../src/kinds/lists.ts";
import { DEFAULT_LISTS, type RepoLists, ValueUnknown } from "#src/kinds/repoLists/repoLists.ts";
import { type Agent, agentSchema } from "../src/sliceSchema.ts";
import type { FactStore } from "../src/stores/store.ts";
import { factFrom, factOf } from "./rows/kindFacts.ts";
import { LabelRefused } from "../src/labelRules.ts";
import { emptyRawOf, fullRawOf } from "./rows/kindRowsFilled.ts";
import { idOf } from "./rows/idOf.ts";

/**
 * Opens a store under the kinds, as an author, with the repo's lists, on the same storage each time
 * within one test.
 */
export type OpenKinds = (author: Agent, lists: RepoLists) => Promise<FactStore<Kinds>>;

/** dalbo's lists, with the measure and the stage the rows here name. */
const LISTS: RepoLists = {
  ...DEFAULT_LISTS,
  stages: [stageNameSchema.parse("build")],
  measures: [measureNameSchema.parse("check-time")],
};

const AGENT = agentSchema.parse("agent-a");

const using = async (store: FactStore<Kinds>, body: (store: FactStore<Kinds>) => Promise<void>) => {
  try {
    await body(store);
  } finally {
    await store[Symbol.asyncDispose]();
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
    await using(await open(AGENT, LISTS), async (store) => {
      expect((await store.write(facts)).written).toBe(
        ROW_KINDS.filter((kind) => writtenOf(kind).length === 2).length + 36,
      );
    });
    await using(await open(AGENT, LISTS), async (store) => {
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
    await using(await open(AGENT, LISTS), async (store) => {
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
      await using(await open(AGENT, LISTS), async (store) => {
        await store.write([factOf("agentAdded")]);
        await expect(store.write([factOf("repoNamed"), bad])).rejects.toThrow(Error);
        expect(await store.list("repoNamed")).toEqual([]);
        expect(await store.list("agentAdded")).toHaveLength(1);
      });
    },
  );
};

const listing = (fresh: () => Promise<OpenKinds>) => {
  it("takes a word on the repo's list, and a stage of a line on any list; refuses one on none (V3)", async () => {
    const open = await fresh();
    await using(await open(AGENT, LISTS), async (store) => {
      const taken = [
        factOf("runStageReached", { stageName: "build" }),
        factOf("runStageReached", { stageName: "line-7" }),
      ];
      expect(await store.write(taken)).toMatchObject({ written: 2 });
      for (const [fields, kind] of [
        [{ stageName: "lin-1" }, "runStageReached"],
        [{ label: "frob" }, "rowLabelled"],
        [{ sliceState: "done" }, "sliceStateSet"],
        [{ measureName: "build-time" }, "measured"],
      ] as const) {
        await expect(store.write([factOf("agentAdded"), factOf(kind, fields)])).rejects.toThrow(
          ValueUnknown,
        );
      }
      expect(await store.list("agentAdded")).toEqual([]);
    });
  });

  it("reads a row whose word has since gone from its list, as it was written (V3)", async () => {
    const open = await fresh();
    await using(await open(AGENT, LISTS), async (store) => {
      await store.write([factOf("runStageReached", { stageName: "build" })]);
    });
    await using(await open(AGENT, DEFAULT_LISTS), async (store) => {
      expect((await store.list("runStageReached")).map((row) => row.stageName)).toEqual(["build"]);
    });
  });
};

/** The response on a message, as its rules take it and as they don't (slice-012c, Design 7, B). */
const ON_A_SLIK = { aboutKind: "slikWritten" } as const;

const holdingLabels = (fresh: () => Promise<OpenKinds>) => {
  it("takes a label its rules take; refuses, as it is, one on a row or with a because they don't", async () => {
    const open = await fresh();
    await using(await open(AGENT, LISTS), async (store) => {
      const taken = [
        factOf("rowLabelled", { ...ON_A_SLIK, label: "questioned" }),
        factOf("rowLabelled", { ...ON_A_SLIK, label: "declined", labelledBecause: "not mine" }),
      ];
      expect(await store.write(taken)).toMatchObject({ written: 2 });
      for (const [fields, code] of [
        [{ label: "accepted", aboutKind: "sliceAdded" }, "LABEL_NOT_HERE"],
        [{ ...ON_A_SLIK, label: "declined" }, "REASON_NEEDED"],
        [{ ...ON_A_SLIK, label: "accepted", labelledBecause: "yes" }, "REASON_NOT_TAKEN"],
      ] as const) {
        const write = store.write([factOf("agentAdded"), factOf("rowLabelled", fields)]);
        await expect(write, code).rejects.toBeInstanceOf(LabelRefused);
        await expect(write, code).rejects.toMatchObject({ code });
      }
      expect(await store.list("agentAdded")).toEqual([]);
    });
  });

  // slice-012c, M5 (cl-albo1 msg 530): a row kept with its id, as an import or a copy keeps it, is
  // held to `on` and `because` as a write is (msg 466, B).
  it("refuses, as it is, a row kept without the because its rules need, keeping none", async () => {
    const open = await fresh();
    await using(await open(AGENT, LISTS), async (store) => {
      const fact = factOf("rowLabelled", { ...ON_A_SLIK, label: "declined" });
      const keep = store.keep([{ id: idOf(fact, AGENT), author: AGENT, fact }]);
      await expect(keep).rejects.toBeInstanceOf(LabelRefused);
      await expect(keep).rejects.toMatchObject({ code: "REASON_NEEDED" });
      expect(await store.list("rowLabelled")).toEqual([]);
    });
  });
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
    listing(fresh);
    holdingLabels(fresh);
  });
};
