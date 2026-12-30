import { describe, expect, it } from "vitest";
import { shortNameSchema } from "#src/commands/planning/planLines.ts";
import { defineSlice } from "#src/commands/sliceAdd.ts";
import { updateSlice } from "#src/commands/sliceSet.ts";
import { startSlice } from "#src/commands/sliceStart.ts";
import { path } from "#tests/helpers/fakeContext.ts";
import { asked, id, IN_REPO, set, WRITE } from "#tests/helpers/sliceCommands.ts";
import { dataOf } from "#tests/helpers/plainError.ts";
import {
  MAIN_HEAD,
  PLAN,
  refused,
  start,
  starting,
  TEMPLATE,
} from "#tests/helpers/sliceStarting.ts";

describe("slice start: the short name", () => {
  it("takes --short, or the plan's own, over its title's", async () => {
    // Arrange
    const fake = starting({});
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));

    // Act
    const given = await startSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      start({ short: shortNameSchema.parse("given") }),
    );

    // Assert
    expect(dataOf(given).branch).toBe("slice-001-given");

    // Arrange
    const own = starting({
      plan: PLAN.replace("# slice-NNN", "# slice-002").replace(
        "slice-NNN-<short>",
        "slice-002-its-own",
      ),
    });
    await defineSlice(own.ctx, IN_REPO, WRITE, asked({}));
    await defineSlice(own.ctx, IN_REPO, WRITE, asked({}));

    // Act
    const fromPlan = await startSlice(own.ctx, IN_REPO, WRITE, start({ slice: id("slice-002") }));

    // Assert
    expect(dataOf(fromPlan).branch).toBe("slice-002-its-own");
  });
});

describe("slice start: the short name, refused", () => {
  it("refuses --short against the plan's own, and a title that gives none", async () => {
    // Arrange
    const own = starting({ plan: PLAN.replace("<short>", "its-own") });
    await defineSlice(own.ctx, IN_REPO, WRITE, asked({}));

    // Act, Assert
    await expect(refused(own, { short: shortNameSchema.parse("other") })).resolves.toStrictEqual({
      code: "PLAN_INVALID",
      message:
        "the plan's short name is its-own, not --short other\nleave out --short, or leave the plan's short name <short>",
    });

    // Arrange
    const wordless = starting({ plan: TEMPLATE.replace("<title>", "!!!") });
    await defineSlice(wordless.ctx, IN_REPO, WRITE, asked({}));

    // Act, Assert
    await expect(refused(wordless, {})).resolves.toStrictEqual({
      code: "PLAN_INVALID",
      message: "the plan's title gives no short name\ngive --short",
    });
  });
});

describe("slice start: the slice and its plan", () => {
  it("refuses a slice not added, started already, or in a state past planned", async () => {
    // Arrange
    const fake = starting({});

    // Act, Assert
    await expect(refused(fake, {})).resolves.toStrictEqual({
      code: "SLICE_NOT_FOUND",
      message:
        'no slice slice-001\nadd it before starting it: pnpm dalbo slice add --name "<name>" --author devalbo',
    });

    // Arrange
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));
    await startSlice(fake.ctx, IN_REPO, WRITE, start({}));

    // Act, Assert
    await expect(refused(fake, {})).resolves.toStrictEqual({
      code: "SLICE_STARTED",
      message:
        "slice-001 started already, at 2026-12-05T23:00:01.000Z, with docs/dalbo/plans/slice-001-plan-the-start.md on slice-001-plan-the-start\nits facts and its plan file are all there: nothing to finish\na slice starts once: pnpm dalbo slices says how its branch stands",
    });

    // Arrange
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));
    await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: id("slice-002"), state: "building" }));

    // Act, Assert
    await expect(refused(fake, { slice: id("slice-002") })).resolves.toStrictEqual({
      code: "SLICE_MOVE_INVALID",
      message: "slice-002 is building\nslice start takes a slice with no state yet, or planned",
    });
  });
});

describe("slice start: its plan refused", () => {
  it("refuses a plan that's missing, isn't the template, or names another slice", async () => {
    // Arrange
    const fake = starting({ plan: PLAN.replace("# slice-NNN", "# slice-007") });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));

    // Act, Assert
    await expect(refused(fake, { planFrom: path("/repo/plans/none.md") })).resolves.toStrictEqual({
      code: "PLAN_INVALID",
      message:
        "no plan at /repo/plans/none.md\ngive --plan-from a plan's file, or --title for dalbo to draft one",
    });
    await expect(refused(fake, {})).resolves.toMatchObject({
      code: "PLAN_INVALID",
      message:
        "the plan isn't the template: its title line names slice-007 and its branch line slice-NNN\nname the same slice in both, or leave both slice-NNN",
    });

    // Arrange
    const other = starting({
      plan: PLAN.replaceAll("slice-NNN", "slice-007").replace("<short>`", "plan-the-start`"),
    });
    await defineSlice(other.ctx, IN_REPO, WRITE, asked({}));

    // Act, Assert
    await expect(refused(other, {})).resolves.toStrictEqual({
      code: "PLAN_INVALID",
      message:
        "the plan names slice-007, not slice-001\nstart slice-007 with it, or leave its id slice-NNN",
    });
    expect(fake.startsAsked).toStrictEqual([]);
  });
});

describe("slice start: branches", () => {
  it("refuses a branch already there, and one to start on that isn't", async () => {
    // Arrange
    const taken = starting({
      branches: { main: MAIN_HEAD, "slice-001-plan-the-start": MAIN_HEAD },
    });
    await defineSlice(taken.ctx, IN_REPO, WRITE, asked({}));

    // Act, Assert
    await expect(refused(taken, {})).resolves.toStrictEqual({
      code: "BRANCH_EXISTS",
      message: "branch slice-001-plan-the-start is there already\ngive --short for another branch",
    });

    // Arrange
    const noMain = starting({ branches: {} });
    await defineSlice(noMain.ctx, IN_REPO, WRITE, asked({}));

    // Act, Assert
    await expect(refused(noMain, {})).resolves.toStrictEqual({
      code: "BRANCH_NOT_FOUND",
      message: "no branch main to start on\nmake or fetch it, then start again",
    });
  });
});
