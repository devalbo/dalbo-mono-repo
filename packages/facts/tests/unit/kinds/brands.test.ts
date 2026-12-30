import { type BrandName, brandNameOf } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import {
  agentNameSchema,
  becauseFreeTextSchema,
  branchNameSchema,
  cacheIgnoredSchema,
  commandFreeTextSchema,
  commandNameSchema,
  docLocationSchema,
  durationMsSchema,
  errorFreeTextSchema,
  machineNameSchema,
  measureValueSchema,
  mergeMessageFreeTextSchema,
  noteFreeTextSchema,
  planSourceSchema,
  refusalCodeSchema,
  rowIdSchema,
  sliceIdSchema,
  sliceNameSchema,
  slikFreeTextSchema,
  slikNumberSchema,
  stillOpenFreeTextSchema,
  targetsFreeTextSchema,
  timestampSchema,
  tokenCountSchema,
  worktreeNameSchema,
} from "#src/kinds/brands.ts";
import { labelSchema, stageNameSchema } from "#src/repoLists/listWords.ts";
import { joined } from "#shared-test/rows/parts.ts";
import { type MostCharacters, mostOf } from "#src/basics/textMost.ts";

/** Design 7's maximums: each brand, and the longest it takes. */
const longest = (
  name: BrandName,
  schema: z.ZodType,
  most: MostCharacters,
  made: (length: MostCharacters) => z.input<typeof noteFreeTextSchema>,
) => ({ name, schema, most, made });
const MAXIMUMS = [
  longest(brandNameOf("SliceName"), sliceNameSchema, 500, (n) => "x".repeat(n)),
  longest(brandNameOf("SliceId"), sliceIdSchema, 100, (n) => `slice-${"1".repeat(n - 6)}`),
  longest(brandNameOf("NoteFreeText"), noteFreeTextSchema, 4000, (n) => "x".repeat(n)),
  longest(brandNameOf("BecauseFreeText"), becauseFreeTextSchema, 4000, (n) => "x".repeat(n)),
  longest(brandNameOf("StillOpenFreeText"), stillOpenFreeTextSchema, 4000, (n) => "x".repeat(n)),
  longest(brandNameOf("BranchName"), branchNameSchema, 250, (n) => "b".repeat(n)),
  longest(brandNameOf("WorktreeName"), worktreeNameSchema, 250, (n) => "w".repeat(n)),
  longest(brandNameOf("MachineName"), machineNameSchema, 250, (n) => "m".repeat(n)),
  longest(brandNameOf("StageName"), stageNameSchema, 250, (n) => "s".repeat(n)),
  longest(brandNameOf("Label"), labelSchema, 250, (n) => "l".repeat(n)),
  longest(brandNameOf("CommandName"), commandNameSchema, 250, (n) => "c".repeat(n)),
  longest(brandNameOf("RefusalCode"), refusalCodeSchema, 250, (n) => "R".repeat(n)),
  longest(brandNameOf("DocLocation"), docLocationSchema, 2000, (n) => "d".repeat(n)),
  longest(brandNameOf("PlanSource"), planSourceSchema, 2000, (n) => "p".repeat(n)),
  longest(brandNameOf("CommandFreeText"), commandFreeTextSchema, 8000, (n) => "x".repeat(n)),
  longest(brandNameOf("TargetsFreeText"), targetsFreeTextSchema, 8000, (n) => "x".repeat(n)),
  longest(brandNameOf("ErrorFreeText"), errorFreeTextSchema, 20_000, (n) => "x".repeat(n)),
  longest(brandNameOf("MergeMessageFreeText"), mergeMessageFreeTextSchema, 20_000, (n) =>
    "x".repeat(n),
  ),
  longest(brandNameOf("SlikFreeText"), slikFreeTextSchema, 64_000, (n) => "x".repeat(n)),
];

describe("the kinds' brands (slice-003a2a, Design 7)", () => {
  it.each(MAXIMUMS)(
    "$name takes $most characters at most, and says so past it",
    ({ schema, most: max, made: of }) => {
      // Act, Assert
      expect(schema.safeParse(of(max)).success).toBe(true);

      // Act
      const over = schema.safeParse(of(max + 1));

      // Assert
      expect(over.success).toBe(false);
      expect(over.error?.issues).toContainEqual(
        expect.objectContaining({ code: "too_big", maximum: max }),
      );
    },
  );

  it("takes no free text or name that's empty", () => {
    // Act, Assert
    for (const schema of [
      noteFreeTextSchema,
      sliceNameSchema,
      docLocationSchema,
      worktreeNameSchema,
    ]) {
      expect(schema.safeParse("").success).toBe(false);
    }
  });
});

describe("the kinds' brands: times, places, words and numbers (slice-003a2a)", () => {
  it("keeps a time to the millisecond: exactly three digits after the second, in UTC (G2)", () => {
    // Act, Assert
    expect(timestampSchema.safeParse("2026-12-05T23:10:39.894Z").success).toBe(true);
    for (const time of [
      "2026-12-05T23:10:39Z",
      "2026-12-05T23:10:39.89Z",
      "2026-12-05T23:10:39.8940Z",
      "2026-12-05T23:10:39.894+01:00",
    ]) {
      expect(timestampSchema.safeParse(time).success, time).toBe(false);
    }
  });

  it("never takes a location with a credential in it", () => {
    // Act, Assert
    for (const location of [
      "docs/guide/data/README.md",
      "https://github.com/a/b/blob/main/x.md",
      "file:///tmp/x.md",
    ]) {
      expect(docLocationSchema.safeParse(location).success, location).toBe(true);
    }
    for (const location of [
      joined("h", "ttps", "://user@github.com/a/b"),
      joined("https", "://user:secret@github.com/a/b"),
    ]) {
      expect(docLocationSchema.safeParse(location).success, location).toBe(false);
    }
  });

  it("takes a repo's words as lowercase, digits and single dashes", () => {
    // Act, Assert
    expect(stageNameSchema.safeParse("line-1").success).toBe(true);
    expect(labelSchema.safeParse("picked-up").success).toBe(true);
    for (const word of ["Line-1", "line--1", "-line", "line-", "1line", "line 1"]) {
      expect(stageNameSchema.safeParse(word).success, word).toBe(false);
    }
  });
});

/** Whether `schema` takes a word as it's written. */
const isTaken = (schema: z.ZodType) => (raw: z.input<typeof noteFreeTextSchema>) =>
  schema.safeParse(raw).success;

describe("the kinds' brands: numbers, yes or no, and names (slice-003a2a)", () => {
  it("takes whole numbers, from 0, or from 1 for a slik's number", () => {
    // Act, Assert
    for (const schema of [durationMsSchema, tokenCountSchema, measureValueSchema]) {
      expect([0, 12].map((value) => schema.safeParse(value).success)).toStrictEqual([true, true]);
      expect([-1, 1.5].map((value) => schema.safeParse(value).success)).toStrictEqual([
        false,
        false,
      ]);
    }
    expect([1, 158].map((value) => slikNumberSchema.safeParse(value).success)).toStrictEqual([
      true,
      true,
    ]);
    expect([0, 1.5].map((value) => slikNumberSchema.safeParse(value).success)).toStrictEqual([
      false,
      false,
    ]);
    expect(cacheIgnoredSchema.safeParse(true).success).toBe(true);
    expect(cacheIgnoredSchema.safeParse(1).success).toBe(false);
  });

  it("names a command in lowercase words, a refusal in capitals, an agent and a row as they're written", () => {
    // Act, Assert
    expect(["slice add", "Slice  add"].map(isTaken(commandNameSchema))).toStrictEqual([
      true,
      false,
    ]);
    expect(["STORE_REQUIRED", "store_required"].map(isTaken(refusalCodeSchema))).toStrictEqual([
      true,
      false,
    ]);
    expect(agentNameSchema.safeParse("cl-vk7").success).toBe(true);
    expect(["MtHWG-7GbtnFuy2RgEN2Fw", "MtHWG"].map(isTaken(rowIdSchema))).toStrictEqual([
      true,
      false,
    ]);
  });
});

describe("the most a text brand holds (slice-012a, A4)", () => {
  it("is read from the brand, one with none refused", () => {
    // Act, Assert
    expect(mostOf(noteFreeTextSchema)).toBe(noteFreeTextSchema.maxLength);
    expect(() => mostOf({ maxLength: null })).toThrow("a brand with no most has none to read");
  });
});
