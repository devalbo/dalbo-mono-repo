import { type ShownWords, shownWords } from "dalbo-brands";
import { expect, test } from "vitest";
import { KINDS, type Kinds } from "#src/kinds/all.ts";
import { ROW_KINDS } from "#src/kinds/lists.ts";
import type { StoredOf } from "#src/schema.ts";
import { brokenBy } from "#shared-test/rows/broken.ts";
import { factFrom, factOf } from "#shared-test/rows/kindFacts.ts";
import { emptyRawOf, fullRawOf } from "#shared-test/rows/kindRowsFilled.ts";
import { AGENT, type FreshKinds, LISTS, wrote } from "./opened.ts";

/** A row of each kind written, and listed as it was written; and one its schema refuses, refused. */

/** Rows as text, sorted, without their ids: two lists the same whatever order a store gave. */
const rowsOf = (rows: readonly StoredOf<Kinds, keyof Kinds>[]): readonly ShownWords[] =>
  rows.map(({ id: _id, ...row }) => shownWords(JSON.stringify(row))).toSorted();

/** A kind's rows as written: full, and empty, once each where the two are one. */
const writtenOf = (kind: keyof Kinds): readonly ShownWords[] => {
  const rows = [fullRawOf(kind), emptyRawOf(kind)].map((raw) =>
    shownWords(JSON.stringify({ ...KINDS[kind].parse(raw), author: AGENT })),
  );
  return [...new Set(rows)].toSorted();
};

const keepingFullAndEmpty = (fresh: FreshKinds): void => {
  test(
    "writes a row of each kind, full and empty, and lists each as it was written (V1)",
    { tags: ["test-id:C-KINDS-01", "guarantee:store/as-it-was-written", "also-in:STORE-07"] },
    async () => {
      // Arrange
      const open = await fresh();
      const facts = ROW_KINDS.flatMap((kind) => [
        factFrom(kind, fullRawOf(kind)),
        factFrom(kind, emptyRawOf(kind)),
      ]);
      const withTwo = ROW_KINDS.filter((kind) => writtenOf(kind).length === 2);

      // Act
      const { written } = await wrote(open, facts);

      // Assert
      expect(written).toBe(withTwo.length + 36);
      await using store = await open(AGENT, LISTS);
      for (const kind of ROW_KINDS) {
        const listed = await store.list(kind);
        expect({ kind, rows: rowsOf(listed) }).toStrictEqual({ kind, rows: writtenOf(kind) });
      }
    },
  );
};

const keepingApart = (fresh: FreshKinds): void => {
  test(
    "keeps yes and no, and a whole number at its least, apart",
    { tags: ["test-id:C-KINDS-02", "guarantee:store/as-it-was-written"] },
    async () => {
      // Arrange
      const open = await fresh();
      await using store = await open(AGENT, LISTS);
      const facts = [
        factOf("runStarted", { cacheIgnored: true }),
        factOf("runStarted", { cacheIgnored: false }),
        factOf("runEnded", { durationMs: 0, savedByCacheMs: 0 }),
      ];

      // Act
      const written = await store.write(facts);
      const started = await store.list("runStarted");
      const ended = await store.list("runEnded");

      // Assert
      expect(written).toMatchObject({ written: 3 });
      expect(started.filter((row) => row.cacheIgnored)).toHaveLength(1);
      expect(started.filter((row) => !row.cacheIgnored)).toHaveLength(1);
      expect(ended).toStrictEqual([expect.objectContaining({ durationMs: 0, savedByCacheMs: 0 })]);
    },
  );
};

export const keepingEvery = (fresh: FreshKinds): void => {
  keepingFullAndEmpty(fresh);
  keepingApart(fresh);
};

/** Rows each refused by its schema (V2): a field it hasn't got, a value off its enum, a kind wrong. */
const REFUSED = [
  brokenBy(factOf("sliceAdded", {}), { stray: "x" }),
  brokenBy(factOf("runEnded", {}), { runOutcome: "won" }),
  brokenBy(factOf("runEnded", {}), { durationMs: "ten" }),
  brokenBy(factOf("runStarted", {}), { cacheIgnored: 1 }),
].map((bad, at) => ({ at, bad }));

export const refusingEach = (fresh: FreshKinds): void => {
  test.each(REFUSED)(
    "refuses row $at its schema refuses, keeping none of the write and the rows there as they were (V2)",
    { tags: ["test-id:C-KINDS-03", "guarantee:store/refused-changes-nothing", "also-in:STORE-02"] },
    async ({ bad }) => {
      // Arrange
      const open = await fresh();
      await using store = await open(AGENT, LISTS);
      await store.write([factOf("agentAdded", {})]);

      // Act
      const write = store.write([factOf("repoNamed", {}), bad]);

      // Assert
      await expect(write).rejects.toThrow(Error);
      const repos = await store.list("repoNamed");
      const agents = await store.list("agentAdded");
      expect(repos).toStrictEqual([]);
      expect(agents).toHaveLength(1);
    },
  );
};
