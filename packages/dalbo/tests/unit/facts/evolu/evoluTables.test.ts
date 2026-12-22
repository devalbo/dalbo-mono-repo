import { describe, expect, it } from "vitest";
import { FACT_TYPES } from "../../../../src/commands/factsCopy.ts";
import { z } from "zod";
import { FACTS } from "../../../../src/facts/schema.ts";
import {
  EVOLU_TABLES,
  type EvoluTable,
  evoluTableOf,
  FACT_ROW_ID,
  fromEvolu,
  toEvolu,
} from "../../../../src/facts/evolu/evoluTables.ts";
import { KINDS } from "../../../../src/facts/kinds/all.ts";
import { idOf } from "../../../helpers/idOf.ts";
import { sliceAddedFact } from "../../../helpers/sliceFacts.ts";

/** Whether a column takes a value, by its Standard Schema, as Evolu asks it. */
const takes = (column: EvoluTable[string] | undefined, value: unknown): boolean => {
  const result = column?.["~standard"].validate(value);
  return result !== undefined && !(result instanceof Promise) && result.issues === undefined;
};

describe("evolu's tables", () => {
  it("make a table for every fact type, with its fields, the id and the author", () => {
    expect(Object.keys(EVOLU_TABLES).toSorted()).toEqual(Object.keys(FACTS).toSorted());
    for (const type of FACT_TYPES) {
      expect(Object.keys(EVOLU_TABLES[type]).toSorted()).toEqual(
        [...Object.keys(FACTS[type].shape), "id", "author"].toSorted(),
      );
    }
  });

  it("check each column with the fact's own schema, and keep yes or no as 1 or 0", () => {
    const table = evoluTableOf(FACTS.sliceAdded);
    expect(takes(table.sliceId, "not-a-slice")).toBe(false);
    expect(takes(table.sliceId, "slice-001")).toBe(true);
    expect(takes(table.author, null)).toBe(true);
    expect(takes(table.author, "Not An Agent")).toBe(false);
    const started = evoluTableOf(KINDS.runStarted);
    expect([0, 1, true, 2].map((value) => takes(started.cacheIgnored, value))).toEqual([
      true,
      true,
      false,
      false,
    ]);
    expect(
      [3, 1.5, Number.NaN].map((value) => takes(evoluTableOf(KINDS.runEnded).durationMs, value)),
    ).toEqual([true, false, false]);
  });

  it("take null in a column of yes, no or null, and nowhere else", () => {
    const table = evoluTableOf(z.strictObject({ seen: z.boolean().nullable(), done: z.boolean() }));
    expect([null, 0, 1].map((value) => takes(table.seen, value))).toEqual([true, true, true]);
    expect(takes(table.done, null)).toBe(false);
  });
});

describe("a fact's yes or no in evolu (slice-003a2a)", () => {
  it("give a fact's yes or no as 1 or 0, and back, where its kind has one", () => {
    expect(toEvolu({ cacheIgnored: true, note: null, count: 3 })).toEqual({
      cacheIgnored: 1,
      note: null,
      count: 3,
    });
    expect(toEvolu({ cacheIgnored: false })).toEqual({ cacheIgnored: 0 });
    expect(() => toEvolu({ when: new Date(0) })).toThrow();
    const row = { id: "x", cacheIgnored: 0, durationMs: 1, runKind: "check" };
    expect(fromEvolu(KINDS.runStarted, row)).toEqual({ ...row, cacheIgnored: false });
    expect(fromEvolu(KINDS.runStarted, { cacheIgnored: 1 })).toEqual({ cacheIgnored: true });
    expect(fromEvolu(KINDS.runStarted, { cacheIgnored: 2 })).toEqual({ cacheIgnored: 2 });
  });

  it("take a fact's content id as a row's id", () => {
    const id = idOf(sliceAddedFact(), "devalbo");
    expect(FACT_ROW_ID.orThrow(id)).toBe(id);
  });
});
