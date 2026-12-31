import { describe, expect, it } from "vitest";
import { FACT_TYPES, FACTS, KINDS } from "dalbo-facts";
import { z } from "zod";
import {
  EVOLU_TABLES,
  type EvoluTable,
  evoluTableOf,
  FACT_ROW_ID,
  fromEvolu,
  toEvolu,
} from "#src/evoluTables.ts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";

type Column = EvoluTable[keyof EvoluTable];
type Given = Parameters<Column["~standard"]["validate"]>[0];

/** Whether a column takes a value, by its Standard Schema, as Evolu asks it. */
const takes = (column: Column | undefined, value: Given): boolean => {
  const result = column?.["~standard"].validate(value);
  return result !== undefined && !(result instanceof Promise) && result.issues === undefined;
};

describe("evolu's tables", () => {
  it("make a table for every fact type, with its fields, the id and the author", () => {
    // Act, Assert
    expect(Object.keys(EVOLU_TABLES).toSorted()).toStrictEqual(Object.keys(FACTS).toSorted());
    for (const type of FACT_TYPES) {
      expect(Object.keys(EVOLU_TABLES[type]).toSorted()).toStrictEqual(
        [...Object.keys(FACTS[type].shape), "id", "author"].toSorted(),
      );
    }
  });

  it("check each column with the fact's own schema, and keep yes or no as 1 or 0", () => {
    // Arrange
    const table = evoluTableOf(FACTS.sliceAdded);

    // Act
    const ids = ["not-a-slice", "slice-001"].map((value) => takes(table.sliceId, value));

    // Assert
    expect(ids).toStrictEqual([false, true]);

    // Act
    const authors = [null, "Not An Agent"].map((value) => takes(table.author, value));

    // Assert
    expect(authors).toStrictEqual([true, false]);

    // Arrange
    const started = evoluTableOf(KINDS.runStarted);

    // Act, Assert
    expect([0, 1, true, 2].map((value) => takes(started.cacheIgnored, value))).toStrictEqual([
      true,
      true,
      false,
      false,
    ]);
    expect(
      [3, 1.5, Number.NaN].map((value) => takes(evoluTableOf(KINDS.runEnded).durationMs, value)),
    ).toStrictEqual([true, false, false]);
  });
});

describe("evolu's tables, a column that may hold null", () => {
  it("take null in a column of yes, no or null, and nowhere else", () => {
    // Arrange
    const table = evoluTableOf(z.strictObject({ seen: z.boolean().nullable(), done: z.boolean() }));

    // Act, Assert
    expect([null, 0, 1].map((value) => takes(table.seen, value))).toStrictEqual([true, true, true]);
    expect(takes(table.done, null)).toBe(false);
  });
});

describe("a fact's yes or no in evolu (slice-003a2a)", () => {
  it("give a fact's yes or no as 1 or 0, and back, where its kind has one", () => {
    // Act, Assert
    expect(toEvolu({ cacheIgnored: true, note: null, count: 3 })).toStrictEqual({
      cacheIgnored: 1,
      note: null,
      count: 3,
    });
    expect(toEvolu({ cacheIgnored: false })).toStrictEqual({ cacheIgnored: 0 });
    expect(() => toEvolu({ when: new Date(0) })).toThrow(z.ZodError);

    // Arrange
    const row = { id: "x", cacheIgnored: 0, durationMs: 1, runKind: "check" };

    // Act, Assert
    expect(fromEvolu(KINDS.runStarted, row)).toStrictEqual({ ...row, cacheIgnored: false });

    // Act
    const read = [1, 2].map((cacheIgnored) => fromEvolu(KINDS.runStarted, { cacheIgnored }));

    // Assert
    expect(read).toStrictEqual([{ cacheIgnored: true }, { cacheIgnored: 2 }]);
  });

  it("take a fact's content id as a row's id", () => {
    // Arrange
    const id = idOf(sliceAddedFact({}), "devalbo");

    // Act, Assert
    expect(FACT_ROW_ID.orThrow(id)).toBe(id);
  });
});
