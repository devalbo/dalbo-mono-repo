import { describe, expect, it } from "vitest";
import {
  DEFAULT_LABELS,
  DEFAULT_LISTS,
  isKnown,
  ROW_KINDS,
  settledHowSchema,
} from "../../../../src/facts/kinds/lists.ts";

/** A label as dalbo defines it. */
const owed = (word: string) => DEFAULT_LABELS.find((defined) => defined.label === word);

describe("the lists (slice-003a2a; the data's closed lists)", () => {
  it("names 36 kinds of row, each once", () => {
    expect(ROW_KINDS).toHaveLength(36);
    expect(new Set(ROW_KINDS).size).toBe(36);
  });

  it("ships the labels the page defines, each once, with what each is owed", () => {
    const labels = DEFAULT_LABELS.map((defined) => defined.label);
    expect(labels).toHaveLength(25);
    expect(new Set(labels).size).toBe(25);
    expect(owed("request")).toMatchObject({ expectsAnswer: true, blocksAtEntry: false });
    expect(owed("observation")).toMatchObject({ expectsAnswer: false, blocksAtEntry: false });
    expect(
      DEFAULT_LABELS.filter((defined) => defined.blocksAtEntry).map((defined) => defined.label),
    ).toEqual(["gap", "mismatch"]);
  });

  it("starts a repo with version 1's six states, dalbo's labels, and no stages or measures", () => {
    expect(DEFAULT_LISTS.states).toEqual([
      "planned",
      "backlog",
      "building",
      "landed-on-parent",
      "landed-on-main",
      "dropped",
    ]);
    expect(DEFAULT_LISTS.labels).toContain("request");
    expect([DEFAULT_LISTS.stages, DEFAULT_LISTS.measures]).toEqual([[], []]);
  });

  it("takes a word its list holds, and `line-<n>` as a stage on any run, never `lin-1`", () => {
    expect(isKnown("nit", DEFAULT_LISTS.labels, "labels")).toBe(true);
    expect(isKnown("nitpick", DEFAULT_LISTS.labels, "labels")).toBe(false);
    expect(isKnown("line-1", DEFAULT_LISTS.stages, "stages")).toBe(true);
    expect(isKnown("line-12", [], "stages")).toBe(true);
    for (const stage of ["lin-1", "line-0", "line-01", "line-"]) {
      expect(isKnown(stage, DEFAULT_LISTS.stages, "stages"), stage).toBe(false);
    }
    expect(isKnown("line-1", DEFAULT_LISTS.labels, "labels")).toBe(false);
  });

  it("holds dalbo's own lists as enums: a value not in one isn't taken", () => {
    expect(settledHowSchema.safeParse("dropped").success).toBe(true);
    expect(settledHowSchema.safeParse("forgotten").success).toBe(false);
  });
});
