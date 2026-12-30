import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { labelSchema } from "#src/repoLists/listWords.ts";
import { ROW_KINDS, settledHowSchema } from "#src/kinds/lists.ts";
import { ANY_LABEL, DEFAULT_LABELS, rulesOf } from "#src/repoLists/labels.ts";
import {
  brandNameSchema,
  DEFAULT_LISTS,
  isKnown,
  listOfBrand,
  ValueUnknown,
} from "#src/repoLists/repoLists.ts";

/** A label as dalbo defines it. */
const owed = (word: z.input<typeof labelSchema>) =>
  DEFAULT_LABELS.find((defined) => defined.label === word);

describe("the lists (slice-003a2a; the data's closed lists)", () => {
  it("names 36 kinds of row, each once", () => {
    // Assert
    expect(ROW_KINDS).toHaveLength(36);
    expect(new Set(ROW_KINDS).size).toBe(36);
  });

  it("ships the labels the page defines, each once, with what each is owed", () => {
    // Arrange
    const labels = DEFAULT_LABELS.map((defined) => defined.label);

    // Assert
    expect(labels).toHaveLength(29);
    expect(new Set(labels).size).toBe(29);
    expect(owed("request")).toMatchObject({ expectsAnswer: true, blocksAtEntry: false });
    expect(owed("observation")).toMatchObject({ expectsAnswer: false, blocksAtEntry: false });
    expect(
      DEFAULT_LABELS.filter((defined) => defined.blocksAtEntry).map((defined) => defined.label),
    ).toStrictEqual(["gap", "mismatch"]);
  });
});

describe("the lists a repo starts with (slice-003a2a)", () => {
  it("starts a repo with version 1's six states, dalbo's labels, and no stages or measures", () => {
    // Assert
    expect(DEFAULT_LISTS.states).toStrictEqual([
      "planned",
      "backlog",
      "building",
      "landed-on-parent",
      "landed-on-main",
      "dropped",
    ]);
    expect(DEFAULT_LISTS.labels).toContain("request");
    expect([DEFAULT_LISTS.stages, DEFAULT_LISTS.measures]).toStrictEqual([[], []]);
  });

  it("takes a word its list holds, and `line-<n>` as a stage on any run, never `lin-1`", () => {
    // Act, Assert
    expect(isKnown("nit", DEFAULT_LISTS.labels, "labels")).toBe(true);
    expect(isKnown("nitpick", DEFAULT_LISTS.labels, "labels")).toBe(false);
    expect(isKnown("line-1", DEFAULT_LISTS.stages, "stages")).toBe(true);
    expect(isKnown("line-12", [], "stages")).toBe(true);
    for (const stage of ["lin-1", "line-0", "line-01", "line-"]) {
      expect(isKnown(stage, DEFAULT_LISTS.stages, "stages"), stage).toBe(false);
    }
    expect(isKnown("line-1", DEFAULT_LISTS.labels, "labels")).toBe(false);
  });
});

describe("a repo's words, checked at write (slice-003a2a, V3)", () => {
  it("refuses a word off its list naming the field, the word and the list's words, or that it's empty", () => {
    // Act
    const refused = new ValueUnknown({
      field: "label",
      value: "frob",
      list: "labels",
      known: ["nit", "wish"],
    });

    // Assert
    expect([refused.field, refused.value, refused.list]).toStrictEqual(["label", "frob", "labels"]);
    expect(refused.message).toBe("label: frob isn't on the repo's labels: nit, wish");

    // Act, Assert
    expect(
      new ValueUnknown({ field: "measureName", value: "check-time", list: "measures", known: [] })
        .message,
    ).toBe("measureName: check-time isn't on the repo's measures: the list is empty");
  });

  it("finds a field's list by its brand, and none for a brand of no list", () => {
    // Act, Assert
    expect(
      ["SliceState", "Label", "StageName", "MeasureName", "NoteFreeText"].map((brand) =>
        listOfBrand(brandNameSchema.parse(brand)),
      ),
    ).toStrictEqual(["states", "labels", "stages", "measures", undefined]);
    expect(listOfBrand()).toBeUndefined();
  });

  it("holds dalbo's own lists as enums: a value not in one isn't taken", () => {
    // Act, Assert
    expect(settledHowSchema.safeParse("dropped").success).toBe(true);
    expect(settledHowSchema.safeParse("forgotten").success).toBe(false);
  });
});

describe("the labels' rules (slice-012c, Design 1a)", () => {
  it("gives every label its rules, the three responses theirs (slice-012c, Design 1a)", () => {
    // Arrange
    const response = { on: ["slikWritten"], by: "addressee", stands: "once-per-agent" };

    // Assert
    expect([owed("accepted"), owed("declined"), owed("questioned")]).toMatchObject([
      { ...response, because: "none" },
      { ...response, because: "needed" },
      { ...response, because: "optional" },
    ]);
    expect([owed("status"), owed("migrated")]).toMatchObject([
      { ...ANY_LABEL, stands: "latest-per-agent" },
      { ...ANY_LABEL, because: "needed" },
    ]);

    // Arrange
    const others = DEFAULT_LABELS.filter(
      ({ label }) => !["accepted", "declined", "questioned", "status", "migrated"].includes(label),
    );

    // Assert
    for (const { label, ...defined } of others) expect(defined, label).toMatchObject(ANY_LABEL);

    // Act, Assert
    expect(rulesOf(labelSchema.parse("a-repos-own"))).toStrictEqual(ANY_LABEL);
  });
});
