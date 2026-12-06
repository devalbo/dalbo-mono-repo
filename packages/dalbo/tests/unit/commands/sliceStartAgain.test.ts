import { describe, expect, it } from "vitest";
import { printStartsAgain } from "../../../src/commands/sliceStartAgain.ts";
import type { BranchSeen, SliceView } from "../../../src/commands/sliceView.ts";
import {
  atSchema,
  blobSchema,
  branchNameSchema,
  commitSchema,
  planPathSchema,
  sliceIdSchema,
} from "../../../src/facts/sliceSchema.ts";
import { fakeContext } from "../../helpers/fakeContext.ts";
import { IN_REPO, workspace } from "../../helpers/sliceCommands.ts";

const STAGING = "/home/me/.local/share/dalbo/0123456789ab/starting";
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
        plan: PLAN,
        planBlob: blobSchema.parse("3".repeat(40)),
        at: atSchema.parse("2026-12-06T12:00:00.000Z"),
      }
    : null,
  branch,
  state: "planned",
  owner: null,
  note: null,
  at: atSchema.parse("2026-12-06T12:00:00.000Z"),
});

const kept = (branches?: Readonly<Record<string, typeof MAIN_HEAD>>) =>
  workspace({
    files: {
      "/repo/pnpm-workspace.yaml": "packages:\n  - packages/*\n",
      [`${STAGING}/${BRANCH}.md`]: "# slice-003: start it\n",
    },
    code: { branches: branches ?? { main: MAIN_HEAD } },
  });

describe("the git commands again", () => {
  it("are asked of Code for a branch not made or with no commit, with the plan kept then", async () => {
    const fake = kept();
    await printStartsAgain(fake.ctx, IN_REPO, [
      view({ kind: "not-made" }),
      view({ kind: "no-commit" }),
      view({ kind: "made" }),
      view({ kind: "onto-missing" }),
      view(null),
      view({ kind: "not-made" }, false),
    ]);
    const again = {
      slice: "slice-003",
      branch: BRANCH,
      onto: MAIN_HEAD,
      planPath: PLAN,
      planText: "# slice-003: start it\n",
      staging: STAGING,
    };
    expect(fake.startsAsked).toEqual([again, again]);
  });

  it("are nothing outside a workspace, and throw when the branch to start on has gone", async () => {
    const outside = fakeContext();
    await printStartsAgain(outside.ctx, IN_REPO, [view({ kind: "not-made" })]);
    expect(outside.startsAsked).toEqual([]);
    await expect(
      printStartsAgain(kept({}).ctx, IN_REPO, [view({ kind: "not-made" })]),
    ).rejects.toThrow("slices: no branch main, which slice-003 starts on");
  });
});
