import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { BranchStart } from "../../../src/adapters/ports.ts";
import { fileTextSchema } from "../../../src/adapters/ports.ts";
import { shortNameSchema } from "../../../src/commands/planFile.ts";
import { defineSlice } from "../../../src/commands/sliceAdd.ts";
import { updateSlice } from "../../../src/commands/sliceSet.ts";
import { type StartAsked, startSlice } from "../../../src/commands/sliceStart.ts";
import { branchNameSchema, type Commit, commitSchema } from "../../../src/facts/sliceSchema.ts";
import { gitBlobOf, path, workspaceFiles } from "../../helpers/fakeContext.ts";
import { factId } from "../../../src/facts/store.ts";
import { asked, DEVALBO, id, IN_REPO, set, WRITE, workspace } from "../../helpers/sliceCommands.ts";
import { sliceStartedFact } from "../../helpers/sliceFacts.ts";

/**
 * `slice start` on the fake: the real plan template, a plan written from it, and a `Code` whose
 * branches are given. What git is asked to do is recorded (`startsAsked`), never done.
 */

const TEMPLATE = readFileSync(
  join(import.meta.dirname, "../../../../../docs/dalbo/plans/TEMPLATE.md"),
  "utf8",
);
const PLAN = TEMPLATE.replace("<title>", "Plan the start of things");
const MAIN_HEAD: Commit = commitSchema.parse("a".repeat(40));
const STAGING = "/home/me/.local/share/dalbo/0123456789ab/starting";

interface Setup {
  readonly plan?: string;
  readonly branches?: Readonly<Record<string, Commit>>;
  readonly starts?: Readonly<Record<string, BranchStart>>;
}

/** A workspace with the template, a plan at /repo/plans/new.md, and `main`. */
const starting = ({ plan = PLAN, branches = { main: MAIN_HEAD }, starts = {} }: Setup = {}) =>
  workspace({
    files: {
      ...workspaceFiles(),
      "/repo/docs/dalbo/plans/TEMPLATE.md": TEMPLATE,
      "/repo/plans/new.md": plan,
    },
    code: { branches, starts },
  });

const start = (fields: Partial<StartAsked> = {}): StartAsked => ({
  slice: id("slice-001"),
  planFrom: path("/repo/plans/new.md"),
  short: null,
  onto: null,
  ...fields,
});

/** The refusal's code and message, for a start dalbo refuses. */
const refused = async (fake: ReturnType<typeof starting>, fields: Partial<StartAsked> = {}) => {
  const result = await startSlice(fake.ctx, IN_REPO, WRITE, start(fields));
  return result.success ? null : result.error;
};

describe("slice start", () => {
  it("records the start and planned, and asks Code for the branch with the plan filled in", async () => {
    const fake = starting();
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    const result = await startSlice(fake.ctx, IN_REPO, WRITE, start());
    const branch = "slice-001-plan-the-start";
    const plan = `docs/dalbo/plans/${branch}.md`;
    const filled = PLAN.replace("# slice-NNN:", "# slice-001:").replace(
      "Branch `slice-NNN-<short>`",
      `Branch \`${branch}\``,
    );
    expect(result.success && result.data.signed.map((each) => each.fact)).toEqual([
      {
        type: "sliceStarted",
        repo: "dalbo-mono-repo",
        slice: "slice-001",
        branch,
        onto: "main",
        plan,
        planBlob: gitBlobOf(fileTextSchema.parse(filled)),
        from: "/repo/plans/new.md",
        at: "2026-12-05T23:00:01.000Z",
      },
      {
        type: "sliceUpdate",
        repo: "dalbo-mono-repo",
        slice: "slice-001",
        state: "planned",
        owner: null,
        note: null,
        at: "2026-12-05T23:00:01.000Z",
      },
    ]);
    expect(result.success && [result.data.branch, result.data.onto, result.data.plan]).toEqual([
      branch,
      "main",
      plan,
    ]);
    expect(fake.startsAsked).toEqual([
      {
        slice: "slice-001",
        branch,
        onto: MAIN_HEAD,
        planPath: plan,
        planText: filled,
        staging: STAGING,
      },
    ]);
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
      "sliceStarted",
    ]);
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
      message: "the plan's short name is its-own, not --short other",
    });
    const wordless = starting({ plan: TEMPLATE.replace("<title>", "!!!") });
    await defineSlice(wordless.ctx, IN_REPO, WRITE, asked());
    expect(await refused(wordless)).toEqual({
      code: "PLAN_INVALID",
      message: "the plan's title gives no short name: give --short",
    });
  });
});

describe("slice start: the slice and its plan", () => {
  it("refuses a slice not added, started already, or in a state past planned", async () => {
    const fake = starting();
    expect(await refused(fake)).toMatchObject({ code: "SLICE_NOT_FOUND" });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    await startSlice(fake.ctx, IN_REPO, WRITE, start());
    expect(await refused(fake)).toEqual({
      code: "SLICE_STARTED",
      message:
        "slice-001 started already, at 2026-12-05T23:00:02.000Z, with docs/dalbo/plans/slice-001-plan-the-start.md on slice-001-plan-the-start",
    });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: id("slice-002"), state: "building" }));
    expect(await refused(fake, { slice: id("slice-002") })).toEqual({
      code: "SLICE_MOVE_INVALID",
      message: "slice-002 is building: slice start takes a slice with no state or planned",
    });
  });

  it("refuses a plan that's missing, isn't the template, or names another slice", async () => {
    const fake = starting({ plan: PLAN.replace("# slice-NNN", "# slice-007") });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    expect(await refused(fake, { planFrom: path("/repo/plans/none.md") })).toEqual({
      code: "PLAN_INVALID",
      message: "no plan at /repo/plans/none.md",
    });
    expect(await refused(fake)).toMatchObject({
      code: "PLAN_INVALID",
      message:
        "the plan isn't the template: its title line names slice-007 and its branch line slice-NNN",
    });
    const other = starting({ plan: PLAN.replaceAll("slice-NNN", "slice-007") });
    await defineSlice(other.ctx, IN_REPO, WRITE, asked());
    expect(await refused(other)).toEqual({
      code: "PLAN_INVALID",
      message: "the plan names slice-007, not slice-001",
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
      message: "branch slice-001-plan-the-start is there already",
    });
    const noMain = starting({ branches: {} });
    await defineSlice(noMain.ctx, IN_REPO, WRITE, asked());
    expect(await refused(noMain)).toEqual({
      code: "BRANCH_NOT_FOUND",
      message: "no branch main to start on",
    });
  });
});

describe("slice start: a subslice", () => {
  it("starts a subslice on its parent's recorded branch, --onto agreeing or not given", async () => {
    const fake = starting({
      branches: { main: MAIN_HEAD, "slice-001-plan-the-start": commitSchema.parse("b".repeat(40)) },
    });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    const parentStart = sliceStartedFact({ branch: "slice-001-plan-the-start" });
    fake.rows.sqlite.set(factId(parentStart), { fact: parentStart, author: DEVALBO });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") }));
    expect(
      await refused(fake, { slice: id("slice-001a"), onto: branchNameSchema.parse("main") }),
    ).toEqual({
      code: "ONTO_INVALID",
      message: "slice-001a starts on slice-001-plan-the-start, not main",
    });
    const result = await startSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      start({ slice: id("slice-001a"), onto: branchNameSchema.parse("slice-001-plan-the-start") }),
    );
    expect(result.success && [result.data.branch, result.data.onto]).toEqual([
      "slice-001a-plan-the-start",
      "slice-001-plan-the-start",
    ]);
    expect(fake.startsAsked.at(-1)?.onto).toBe("b".repeat(40));
  });
});

describe("slice start: a parent with two starts recorded", () => {
  it("starts its subslice on the first, the start that holds", async () => {
    const fake = starting({
      branches: { main: MAIN_HEAD, "slice-001-first": commitSchema.parse("d".repeat(40)) },
    });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    const later = sliceStartedFact({ branch: "slice-001-later", at: "2026-12-06T09:00:00.000Z" });
    const first = sliceStartedFact({ branch: "slice-001-first" });
    for (const fact of [later, first]) {
      fake.rows.sqlite.set(factId(fact), { fact, author: DEVALBO });
    }
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") }));
    const result = await startSlice(fake.ctx, IN_REPO, WRITE, start({ slice: id("slice-001a") }));
    expect(result.success && result.data.onto).toBe("slice-001-first");
  });
});

describe("slice start: a subslice whose parent was started by hand", () => {
  it("takes --onto for a parent with no start recorded, refusing without it", async () => {
    const fake = starting({
      branches: { main: MAIN_HEAD, "slice-001-by-hand": commitSchema.parse("c".repeat(40)) },
    });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") }));
    expect(await refused(fake, { slice: id("slice-001a") })).toEqual({
      code: "ONTO_INVALID",
      message: "slice-001 has no start recorded: give --onto <its branch>",
    });
    const onto = branchNameSchema.parse("slice-001-by-hand");
    const result = await startSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      start({ slice: id("slice-001a"), onto }),
    );
    expect(result.success && result.data.onto).toBe("slice-001-by-hand");
    expect(await refused(fake, { onto: branchNameSchema.parse("develop") })).toEqual({
      code: "ONTO_INVALID",
      message: "slice-001 starts on main, not develop",
    });
  });
});
