import { timestampSchema } from "../../../src/facts/kinds/brands.ts";
import { describe, expect, it } from "vitest";
import { printStartsAgain } from "../../../src/commands/sliceStartAgain.ts";
import type { BranchSeen, SliceView } from "../../../src/commands/sliceView.ts";
import {
  blobSchema,
  branchNameSchema,
  commitSchema,
  planPathSchema,
  sliceIdSchema,
} from "../../../src/facts/sliceSchema.ts";
import { fakeContext } from "../../helpers/fakeContext.ts";
import { IN_REPO, workspace } from "../../helpers/sliceCommands.ts";

const MAIN_HEAD = commitSchema.parse("a".repeat(40));
const BRANCH = branchNameSchema.parse("slice-003-start-it");
const PLAN = planPathSchema.parse("docs/dalbo/plans/slice-003-start-it.md");

/** slice-003, started on `main`, its branch as `branch` says; not started when null. */
const view = (branch: BranchSeen | null, started = true): SliceView => ({
  slice: sliceIdSchema.parse("slice-003"),
  name: null,
  parent: null,
  plan: PLAN,
  started: started
    ? {
        branch: BRANCH,
        onto: branchNameSchema.parse("main"),
        plan: { path: PLAN, blob: blobSchema.parse("3".repeat(40)) },
        at: timestampSchema.parse("2026-12-06T12:00:00.000Z"),
      }
    : null,
  branch,
  state: "planned",
  owner: null,
  note: null,
  at: timestampSchema.parse("2026-12-06T12:00:00.000Z"),
});

/** A workspace with the plan in the working copy (or not), and `main` unless `branches` say. */
const kept = (branches?: Readonly<Record<string, typeof MAIN_HEAD>>, planThere = true) =>
  workspace({
    files: {
      "/repo/pnpm-workspace.yaml": "packages:\n  - packages/*\n",
      ...(planThere ? { [`/repo/${PLAN}`]: "# slice-003: start it\n" } : {}),
    },
    code: { branches: branches ?? { main: MAIN_HEAD } },
  });

describe("the git commands again", () => {
  it("are asked of Code for a branch not made or with no commit, from what's recorded", async () => {
    const fake = kept();
    await printStartsAgain(fake.ctx, IN_REPO, [
      view({ kind: "not-made" }),
      view({ kind: "no-commit" }),
      view({ kind: "made", changed: false }),
      view({ kind: "merged" }),
      view({ kind: "onto-missing" }),
      view(null),
      view({ kind: "not-made" }, false),
    ]);
    const again = { slice: "slice-003", branch: BRANCH, onto: MAIN_HEAD, planPath: PLAN };
    // Not made: made; no commit of its own: switched to (cl-rp1's finding 2).
    expect(fake.startsAsked).toEqual([
      { ...again, made: false },
      { ...again, made: true },
    ]);
    expect(fake.printed).toEqual([]);
  });

  it("say first when the plan isn't in the working copy", async () => {
    const fake = kept(undefined, false);
    await printStartsAgain(fake.ctx, IN_REPO, [view({ kind: "not-made" })]);
    expect(fake.printed).toEqual([
      `dalbo: slice-003's plan isn't at ${PLAN} in the working copy\n  git add needs it there`,
    ]);
    expect(fake.startsAsked).toHaveLength(1);
  });

  it("are nothing outside a workspace", async () => {
    const outside = fakeContext();
    await printStartsAgain(outside.ctx, IN_REPO, [view({ kind: "not-made" })]);
    expect(outside.startsAsked).toEqual([]);
  });

  it("say, in words, when the branch to start on has gone, and give no commands (cl-rp1's finding 4)", async () => {
    const fake = kept({});
    await printStartsAgain(fake.ctx, IN_REPO, [view({ kind: "not-made" })]);
    expect(fake.printed).toEqual([
      `dalbo: slice-003's branch ${BRANCH} can't be made: there's no branch main now, which it starts on\n  bring main back, then pnpm dalbo slices gives the git commands`,
    ]);
    expect(fake.startsAsked).toEqual([]);
  });
});
