import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { renderSigned, renderSlices } from "../../../src/cli/renderSlices.ts";
import { atSchema, sliceIdSchema } from "../../../src/facts/sliceSchema.ts";
import { factId } from "../../../src/facts/store.ts";
import { sliceFact } from "../../helpers/sliceFacts.ts";

const fact = sliceFact();
const ADDED = shownWords("slice-001 added");
const signed = (sqlite: boolean, evolu: boolean) => ({
  fact,
  id: factId(fact),
  written: { sqlite, evolu },
});

describe("renderSigned", () => {
  it("says which store had the fact already", () => {
    const short = factId(fact).slice(0, 8);
    expect(renderSigned(ADDED, signed(true, true))).toBe(
      `dalbo: slice-001 added ${short} to sqlite and evolu`,
    );
    expect(renderSigned(ADDED, signed(false, true))).toMatch(/ \(already in sqlite\)$/u);
    expect(renderSigned(ADDED, signed(true, false))).toMatch(/ \(already in evolu\)$/u);
    expect(renderSigned(ADDED, signed(false, false))).toMatch(/ \(already in both\)$/u);
  });
});

describe("renderSlices", () => {
  it("names a slice that was only updated, never added, as not added", () => {
    const view = {
      slice: sliceIdSchema.parse("slice-005"),
      name: null,
      parent: null,
      plan: null,
      started: null,
      state: "building",
      owner: null,
      note: null,
      at: atSchema.parse("2026-12-05T23:00:00.000Z"),
    } as const;
    expect(renderSlices([view])).toBe("slice-005  building  -  (not added)");
  });
});
