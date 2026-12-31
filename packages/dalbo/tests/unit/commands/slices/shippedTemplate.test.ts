import { readFileSync } from "node:fs";
import { join } from "node:path";
import { filePathSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { planFor } from "#src/commands/slicePlan.ts";
import { planTitleSchema } from "#src/commands/planning/planLines.ts";
import { planTextSchema, templateHeadings } from "#src/commands/planning/planText.ts";
import { fakeContext } from "#tests/helpers/fakeContext.ts";
import { dataOf, errorOf, plainError } from "#tests/helpers/plainError.ts";
import { MAIN_HEAD, start, TEMPLATE } from "#tests/helpers/sliceStarting.ts";

/** slice-078: a slice started in a repo with no plan template of its own, from the one dalbo ships. */

const SHIPPED = readFileSync(
  join(import.meta.dirname, "..", "..", "..", "..", "defaults", "plan-template.md"),
  "utf8",
);
const REPO = filePathSchema.parse("/repo");
const SHIPPED_AT = "/repo/packages/dalbo/defaults/plan-template.md";
type Place = Parameters<typeof planFor>[1];
const THERE: Place = { root: REPO, from: REPO, folder: REPO, at: null };
const TO_BE_MADE: Place = { ...THERE, folder: filePathSchema.parse("/new"), at: MAIN_HEAD };
const TITLED = start({ planFrom: null, title: planTitleSchema.parse("Say hello") });

describe("the template dalbo ships", { tags: ["slice:078"] }, () => {
  it("has our own template's headings", () => {
    // Arrange
    const ours = templateHeadings(planTextSchema.parse(TEMPLATE));

    // Act, Assert
    expect(templateHeadings(planTextSchema.parse(SHIPPED))).toStrictEqual(ours);
  });

  it.for<[Parameters<typeof describe>[0], Place]>([
    ["the folder it's in", THERE],
    ["the commit its folder will be at", TO_BE_MADE],
  ])("drafts the plan where %s has none, and is recorded as dalbo's", async ([, place]) => {
    // Arrange
    const { ctx } = fakeContext({
      files: { [SHIPPED_AT]: SHIPPED },
      code: { committed: { [MAIN_HEAD]: {} } },
    });

    // Act
    const plan = await planFor(ctx, place, TITLED);

    // Assert
    expect(dataOf(plan)).toMatchObject({
      short: "say-hello",
      source: "dalbo's defaults/plan-template.md",
    });
    expect(dataOf(plan).text).toContain("# slice-NNN: Say hello\n");
    expect(dataOf(plan).text).not.toContain("How to use this template");
  });
});

describe("which template a plan is read against", { tags: ["slice:078"] }, () => {
  it("is the repo's own, where it has one at the commit its folder will be at", async () => {
    // Arrange
    const own = "docs/dalbo/plans/TEMPLATE.md";
    const { ctx } = fakeContext({
      files: { [SHIPPED_AT]: SHIPPED },
      code: { committed: { [MAIN_HEAD]: { [own]: TEMPLATE } } },
    });

    // Act
    const plan = await planFor(ctx, TO_BE_MADE, TITLED);

    // Assert
    expect(dataOf(plan).source).toBe(own);
    expect(dataOf(plan).text).toContain("Decided by devalbo.");
  });

  it("is dalbo's where there's none, and a refusal names it", async () => {
    // Arrange
    const { ctx } = fakeContext({
      files: { [SHIPPED_AT]: SHIPPED, "/repo/new.md": SHIPPED.replace("## Goal", "## Aim") },
    });

    // Act
    const plan = await planFor(ctx, THERE, start({ planFrom: filePathSchema.parse("new.md") }));

    // Assert
    expect(plainError(errorOf(plan)).message).toContain(
      `every ## heading of ${SHIPPED_AT}, in order`,
    );
  });
});
