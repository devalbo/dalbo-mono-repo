import { REPO_ID } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { fileTextSchema } from "dalbo-facts";
import { shortNameSchema } from "../../../src/commands/planFile.ts";
import { defineSlice } from "../../../src/commands/sliceAdd.ts";
import { updateSlice } from "../../../src/commands/sliceSet.ts";
import { startSlice } from "../../../src/commands/sliceStart.ts";
import { sourceOf } from "../../../src/commands/sliceStartChecks.ts";
import { gitBlobOf, path } from "../../helpers/fakeContext.ts";
import { asked, id, IN_REPO, set, WRITE } from "../../helpers/sliceCommands.ts";
import { plainError } from "../../helpers/plainError.ts";
import {
  MAIN_HEAD,
  PLAN,
  refused,
  start,
  starting,
  TEMPLATE,
} from "../../helpers/sliceStarting.ts";

/** `slice start` on the fake, at the top: a slice, its plan, its branch (`sliceStarting.ts`). */

const BRANCH = "slice-001-plan-the-start";
const FILLED = fileTextSchema.parse(
  PLAN.replace("# slice-NNN:", "# slice-001:").replace(
    "Branch `slice-NNN-<short>`",
    `Branch \`${BRANCH}\``,
  ),
);
const PLANNED = { path: `docs/dalbo/plans/${BRANCH}.md`, blob: gitBlobOf(FILLED) };

describe("slice start", () => {
  it("records the start and planned, writes the plan filled in, and asks Code for the branch", async () => {
    const fake = starting();
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    const result = await startSlice(fake.ctx, IN_REPO, WRITE, start());
    expect(result.success && result.data.signed.map((each) => each.fact)).toEqual([
      {
        type: "sliceStartedOnBranch",
        repoId: REPO_ID,
        atTime: "2026-12-05T23:00:01.000Z",
        sliceId: "slice-001",
        sliceBranchName: BRANCH,
        startsFromBranchName: "main",
        docLocation: PLANNED.path,
        docBlob: PLANNED.blob,
        planDraftedIn: "plans/new.md",
      },
      {
        type: "sliceStateSet",
        repoId: REPO_ID,
        atTime: "2026-12-05T23:00:01.000Z",
        sliceId: "slice-001",
        sliceState: "planned",
        stateReason: null,
        atCommit: null,
        note: null,
      },
    ]);
    expect(result.success && [result.data.branch, result.data.onto, result.data.plan]).toEqual([
      BRANCH,
      "main",
      PLANNED.path,
    ]);
    expect(fake.files.get(`/repo/${PLANNED.path}`)).toBe(FILLED);
    expect(fake.startsAsked).toEqual([
      {
        slice: "slice-001",
        branch: BRANCH,
        onto: MAIN_HEAD,
        plan: PLANNED,
        made: false,
        into: null,
      },
    ]);
  });
});

describe("slice start: the plan in the working copy", () => {
  it("refuses a plan already at its path, writing nothing", async () => {
    const there = "/repo/docs/dalbo/plans/slice-001-plan-the-start.md";
    const fake = starting({ more: { [there]: "someone's own\n" } });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    expect(await refused(fake)).toEqual({
      code: "PLAN_EXISTS",
      message:
        "docs/dalbo/plans/slice-001-plan-the-start.md is in the working copy already, where slice start writes the plan\nmove it aside, or give --short for another branch and plan",
    });
    expect(fake.files.get(there)).toBe("someone's own\n");
    expect(fake.startsAsked).toEqual([]);
  });

  it("writes no plan and asks for no branch when a store refuses the facts", async () => {
    const fake = starting({ failAtFact: 2 });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    expect(await refused(fake)).toMatchObject({ code: "STORE_WRITE_FAILED" });
    expect(fake.files.has("/repo/docs/dalbo/plans/slice-001-plan-the-start.md")).toBe(false);
    expect(fake.startsAsked).toEqual([]);
  });

  it("refuses, the start recorded, when the plan can't be written, asking for no branch", async () => {
    const fake = starting({ readOnly: ["/repo/docs/dalbo/plans"] });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    const result = await startSlice(fake.ctx, IN_REPO, WRITE, start());
    expect(result.success ? null : plainError(result.error)).toEqual({
      code: "PLAN_WRITE_FAILED",
      message:
        "slice-001 is started, but its plan couldn't be written to docs/dalbo/plans/slice-001-plan-the-start.md: Error: EACCES: permission denied, open '/repo/docs/dalbo/plans/slice-001-plan-the-start.md'\nits text is on stdout (this on stderr): make docs/dalbo/plans writable, then run this slice start again, which writes it and gives the git commands",
    });
    expect(result.success ? null : result.error.output).toBe(
      PLAN.replace("# slice-NNN", "# slice-001").replace(
        "Branch `slice-NNN-<short>`",
        "Branch `slice-001-plan-the-start`",
      ),
    );
    expect(fake.printed).toEqual([]);
    expect([...fake.rows.sqlite.values()].map((row) => row.fact.type)).toContain(
      "sliceStartedOnBranch",
    );
    expect(fake.startsAsked).toEqual([]);
  });
});

describe("slice start: a slice planned already", () => {
  it("writes only the start for a slice planned already, its plan from where it runs", async () => {
    const fake = starting();
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: id("slice-001"), state: "planned" }));
    const result = await startSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      start({ planFrom: path("../../plans/new.md") }),
    );
    expect(result.success && result.data.signed.map((each) => each.fact.type)).toEqual([
      "sliceStartedOnBranch",
    ]);
  });
});

describe("slice start: where its plan came from, kept (slice-003a3, Design 8)", () => {
  it("keeps a plan in the repo by its path from the root, and one outside it by its name alone", async () => {
    const fake = starting({ more: { "/home/someone/drafts/outside.md": PLAN } });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    const result = await startSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      start({ planFrom: path("/home/someone/drafts/outside.md") }),
    );
    expect(result.success && result.data.signed[0].fact).toMatchObject({
      planDraftedIn: "outside.md",
    });
  });

  it("reads a source held before, a full path, as a start keeps it now, and one kept so as it is", () => {
    const root = path("/repo");
    expect(sourceOf(root, path("/repo/plans/new.md"))).toBe("plans/new.md");
    expect(sourceOf(root, path("/repository/plans/new.md"))).toBe("new.md");
    expect(sourceOf(root, path("plans/new.md"))).toBe("plans/new.md");
  });
});

describe("slice start: the short name", () => {
  it("takes --short, or the plan's own, over its title's", async () => {
    const fake = starting();
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    const given = await startSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      start({ short: shortNameSchema.parse("given") }),
    );
    expect(given.success && given.data.branch).toBe("slice-001-given");
    const own = starting({
      plan: PLAN.replace("# slice-NNN", "# slice-002").replace(
        "slice-NNN-<short>",
        "slice-002-its-own",
      ),
    });
    await defineSlice(own.ctx, IN_REPO, WRITE, asked());
    await defineSlice(own.ctx, IN_REPO, WRITE, asked());
    const fromPlan = await startSlice(own.ctx, IN_REPO, WRITE, start({ slice: id("slice-002") }));
    expect(fromPlan.success && fromPlan.data.branch).toBe("slice-002-its-own");
  });

  it("refuses --short against the plan's own, and a title that gives none", async () => {
    const own = starting({ plan: PLAN.replace("<short>", "its-own") });
    await defineSlice(own.ctx, IN_REPO, WRITE, asked());
    expect(await refused(own, { short: shortNameSchema.parse("other") })).toEqual({
      code: "PLAN_INVALID",
      message:
        "the plan's short name is its-own, not --short other\nleave out --short, or leave the plan's short name <short>",
    });
    const wordless = starting({ plan: TEMPLATE.replace("<title>", "!!!") });
    await defineSlice(wordless.ctx, IN_REPO, WRITE, asked());
    expect(await refused(wordless)).toEqual({
      code: "PLAN_INVALID",
      message: "the plan's title gives no short name\ngive --short",
    });
  });
});

describe("slice start: the slice and its plan", () => {
  it("refuses a slice not added, started already, or in a state past planned", async () => {
    const fake = starting();
    expect(await refused(fake)).toEqual({
      code: "SLICE_NOT_FOUND",
      message:
        'no slice slice-001\nadd it before starting it: pnpm dalbo slice add --name "<name>" --author devalbo',
    });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    await startSlice(fake.ctx, IN_REPO, WRITE, start());
    expect(await refused(fake)).toEqual({
      code: "SLICE_STARTED",
      message:
        "slice-001 started already, at 2026-12-05T23:00:02.000Z, with docs/dalbo/plans/slice-001-plan-the-start.md on slice-001-plan-the-start\nits facts and its plan file are all there: nothing to finish\na slice starts once: pnpm dalbo slices says how its branch stands",
    });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: id("slice-002"), state: "building" }));
    expect(await refused(fake, { slice: id("slice-002") })).toEqual({
      code: "SLICE_MOVE_INVALID",
      message: "slice-002 is building\nslice start takes a slice with no state yet, or planned",
    });
  });

  it("refuses a plan that's missing, isn't the template, or names another slice", async () => {
    const fake = starting({ plan: PLAN.replace("# slice-NNN", "# slice-007") });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    expect(await refused(fake, { planFrom: path("/repo/plans/none.md") })).toEqual({
      code: "PLAN_INVALID",
      message:
        "no plan at /repo/plans/none.md\ngive --plan-from a plan's file, or --title for dalbo to draft one",
    });
    expect(await refused(fake)).toMatchObject({
      code: "PLAN_INVALID",
      message:
        "the plan isn't the template: its title line names slice-007 and its branch line slice-NNN\nname the same slice in both, or leave both slice-NNN",
    });
    const other = starting({
      plan: PLAN.replaceAll("slice-NNN", "slice-007").replace("<short>`", "plan-the-start`"),
    });
    await defineSlice(other.ctx, IN_REPO, WRITE, asked());
    expect(await refused(other)).toEqual({
      code: "PLAN_INVALID",
      message:
        "the plan names slice-007, not slice-001\nstart slice-007 with it, or leave its id slice-NNN",
    });
    expect(fake.startsAsked).toEqual([]);
  });
});

describe("slice start: branches", () => {
  it("refuses a branch already there, and one to start on that isn't", async () => {
    const taken = starting({
      branches: { main: MAIN_HEAD, "slice-001-plan-the-start": MAIN_HEAD },
    });
    await defineSlice(taken.ctx, IN_REPO, WRITE, asked());
    expect(await refused(taken)).toEqual({
      code: "BRANCH_EXISTS",
      message: "branch slice-001-plan-the-start is there already\ngive --short for another branch",
    });
    const noMain = starting({ branches: {} });
    await defineSlice(noMain.ctx, IN_REPO, WRITE, asked());
    expect(await refused(noMain)).toEqual({
      code: "BRANCH_NOT_FOUND",
      message: "no branch main to start on\nmake or fetch it, then start again",
    });
  });
});
