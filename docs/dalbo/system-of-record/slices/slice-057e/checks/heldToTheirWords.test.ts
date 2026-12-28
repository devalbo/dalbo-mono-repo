import { type BrandName, brandNameOf } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import {
  type noteFreeTextSchema,
  rowIdSchema,
  runIdSchema,
  slikIdSchema,
  labelSchema,
  measureNameSchema,
  sliceStateWordSchema,
  stageNameSchema,
  DEFAULT_LISTS,
  isKnown,
} from "dalbo-facts";
import { blockIdSchema, candidateIdSchema, mergeRequestIdSchema } from "#src/kinds/brands.ts";
import { workflowNameSchema } from "#src/repoLists/listWords.ts";

type Given = z.input<typeof noteFreeTextSchema>;

/** A brand, by its name and its schema. */
interface Named {
  readonly name: BrandName;
  readonly schema: z.ZodType;
}
const named = (name: Given, schema: z.ZodType): Named => ({ name: brandNameOf(name), schema });

const LIST_WORDS = [
  named("SliceState", sliceStateWordSchema),
  named("StageName", stageNameSchema),
  named("Label", labelSchema),
  named("MeasureName", measureNameSchema),
  named("WorkflowName", workflowNameSchema),
];

const ROW_IDS = [
  named("RowId", rowIdSchema),
  named("SlikId", slikIdSchema),
  named("RunId", runIdSchema),
  named("CandidateId", candidateIdSchema),
  named("MergeRequestId", mergeRequestIdSchema),
  named("BlockId", blockIdSchema),
];

/** What `schema` says of `value`, a line for each fault. */
const saidOf = ({ schema }: Named, value: Given) =>
  schema.safeParse(value).error?.issues.map(({ message }) => message);

describe("a word of a repo's lists (slice-057e's review)", () => {
  it.each(LIST_WORDS)("is 250 characters at the most, for $name", ({ schema }) => {
    // Assert
    expect(schema.safeParse("w".repeat(250)).success).toBe(true);
    expect(schema.safeParse("w".repeat(251)).success).toBe(false);
  });

  it.each(LIST_WORDS)("is refused by its own name, $name", (word) => {
    // Assert
    expect(saidOf(word, "Not A Word")).toStrictEqual([
      `${word.name} is lowercase letters, digits and single dashes`,
    ]);
  });
});

describe("a row's id (slice-057e's review)", () => {
  it.each(ROW_IDS)("is 22 characters, no fewer and no more, for $name", ({ schema }) => {
    // Assert
    expect(schema.safeParse("A".repeat(22)).success).toBe(true);
    expect(schema.safeParse("A".repeat(21)).success).toBe(false);
    expect(schema.safeParse("A".repeat(23)).success).toBe(false);
  });

  it.each(ROW_IDS)("is refused by its own name, $name", (id) => {
    // Assert
    expect(saidOf(id, "short")).toStrictEqual([
      `${id.name} is 22 letters, digits, dashes or underscores`,
    ]);
  });
});

describe("a word taken whatever the list (slice-057e's review)", () => {
  it.each(["folder", "sqlite", "pages"])(
    "is each of dalbo's own measures of the %s lock",
    (lock) => {
      // Act
      const taken = ["waited", "longest-hold", "refused"].map((what) =>
        isKnown(`${lock}-lock-${what}`, [], "measures"),
      );

      // Assert
      expect(taken).toStrictEqual([true, true, true]);
    },
  );

  it.each(["my-folder-lock-waited", "folder-lock-waited-long", "line-1"])(
    "isn't %s, as a measure",
    (word) => {
      // Assert
      expect(isKnown(word, [], "measures")).toBe(false);
    },
  );

  it("is one of dalbo's measures as a measure alone, and `line-<n>` whole", () => {
    // Assert
    expect(isKnown("folder-lock-waited", [], "stages")).toBe(false);
    expect(isKnown("line-1-more", [], "stages")).toBe(false);
  });

  it("isn't the beginning of a word its list holds", () => {
    // Assert
    expect(DEFAULT_LISTS.labels).toContain("request");
    expect(isKnown("req", DEFAULT_LISTS.labels, "labels")).toBe(false);
  });
});
