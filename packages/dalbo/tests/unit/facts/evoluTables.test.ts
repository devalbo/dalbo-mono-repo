import { describe, expect, it } from "vitest";
import { FACTS } from "../../../src/facts/schema.ts";
import { EVOLU_TABLES, FACT_ROW_ID, evoluTableOf } from "../../../src/facts/evoluTables.ts";
import { factId } from "../../../src/facts/store.ts";
import { sliceFact } from "../../helpers/sliceFacts.ts";

describe("evolu's tables", () => {
  it("make a table for every fact type, with its fields, the id and the author", () => {
    expect(Object.keys(EVOLU_TABLES).toSorted()).toEqual(Object.keys(FACTS).toSorted());
    for (const type of ["slice", "sliceUpdate", "sliceStarted"] as const) {
      expect(Object.keys(EVOLU_TABLES[type]).toSorted()).toEqual(
        [...Object.keys(FACTS[type].shape), "id", "author"].toSorted(),
      );
    }
  });

  it("check each column with the fact's own schema, so a branded field stays branded", () => {
    const table = evoluTableOf(FACTS.slice);
    expect(table.name).toBe(FACTS.slice.shape.name);
    expect(table.slice.safeParse("not-a-slice").success).toBe(false);
    expect(table.author.safeParse(null).success).toBe(true);
    expect(table.author.safeParse("Not An Agent").success).toBe(false);
  });

  it("take a fact's content id as a row's id", () => {
    const id = factId(sliceFact());
    expect(FACT_ROW_ID.orThrow(id)).toBe(id);
  });
});
