import { describe, expect, it, vi } from "vitest";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { freeText } from "dalbo-brands";
import { z } from "zod";
import { type Linted, linting } from "#tests/helpers/fences/linted.ts";
import { fenceSchema } from "#tests/helpers/fences/planted.ts";
import { printedConfig } from "#tests/helpers/printedBy.ts";
import { FENCE_ROWS } from "#tests/helpers/fences/rows.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/**
 * The lint's fences, held by a table of imports (slice-031f, FENCE-1): what each package may not import, refused by
 * the repo's own config, and what's near it, let by. Until this, each was planted by hand, and each list tried found
 * holes the one before had missed (cl-rp1/305).
 */

const lint = linting(FENCE_ROWS);

/** A row that came out otherwise than the table says, and what was said of it. */
const wrongIn = (linted: Linted) =>
  FENCE_ROWS.flatMap((row, index) => {
    const said = linted[index] ?? [];
    const { refusedBy } = row;
    const right =
      refusedBy === null
        ? said.length === 0
        : said.length > 0 && said.every((words) => words.includes(refusedBy));
    return right ? [] : [{ ...row, said }];
  });

/** Every message of a fence in the config, by the rule's own shape; `deny` is how oxlint prints `error`. */
const fencedSchema = z.object({
  "no-restricted-imports": z.tuple([
    z.literal("deny"),
    z.object({ patterns: z.array(z.object({ message: freeText("a fence's words") })) }),
  ]),
});
const messages = new Set(
  printedConfig().overrides.flatMap(({ rules }) => {
    const fenced = fencedSchema.safeParse(rules);
    return fenced.success
      ? fenced.data["no-restricted-imports"][1].patterns.map(({ message }) => message)
      : [];
  }),
);

describe("the lint's fences", () => {
  it("has each row once", () => {
    // Arrange
    const written = FENCE_ROWS.map(({ at, code }) => `${at}\n${code}`);

    // Assert
    expect(written.filter((row, index) => written.indexOf(row) !== index)).toStrictEqual([]);
  });

  it("refuse each import the table refuses, by its own fence, and let the rest by", async () => {
    // Act, Assert
    const found = await lint(null);
    expect(wrongIn(found)).toStrictEqual([]);
  });

  it("are each in the table", () => {
    // Arrange
    const named = [...messages].map((message) =>
      fenceSchema.options.filter((fence) => message.includes(fence)),
    );

    // Assert
    expect(named.every(({ length }) => length === 1)).toBe(true);
    expect(new Set(named.flat())).toStrictEqual(new Set(fenceSchema.options));
  });

  it.each(fenceSchema.options)("fail the rows they held, once taken out: %s", async (fence) => {
    // Act
    const found = await lint(fence);
    const wrong = wrongIn(found);

    // Assert
    const held = FENCE_ROWS.filter(({ refusedBy }) => refusedBy === fence);
    expect(held.length).toBeGreaterThan(0);
    expect(wrong.map(({ at, code }) => ({ at, code }))).toStrictEqual(
      held.map(({ at, code }) => ({ at, code })),
    );
  });
});
