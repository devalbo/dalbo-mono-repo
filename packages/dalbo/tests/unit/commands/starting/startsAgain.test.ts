import {
  timestampSchema,
  blobSchema,
  branchNameSchema,
  commitSchema,
  planPathSchema,
  sliceIdSchema,
} from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { printStartsAgain } from "#src/commands/starting/startsAgain.ts";
import type { BranchSeen, SliceView } from "#src/commands/sliceView.ts";
import { type FakeCode, fakeContext } from "#tests/helpers/fakeContext.ts";
import { IN_REPO, workspace } from "#tests/helpers/sliceCommands.ts";

const MAIN_HEAD = commitSchema.parse("a".repeat(40));
const BRANCH = branchNameSchema.parse("slice-003-start-it");
const PLAN = {
  path: planPathSchema.parse("docs/dalbo/plans/slice-003-start-it.md"),
  blob: blobSchema.parse("3".repeat(40)),
};

/** slice-003, started on `main`, its branch as `branch` says; null where it isn't looked at. */
const view = (branch: BranchSeen | null): SliceView => ({
  slice: sliceIdSchema.parse("slice-003"),
  name: null,
  parent: null,
  plan: PLAN.path,
  started: {
    branch: BRANCH,
    onto: branchNameSchema.parse("main"),
    plan: PLAN,
    at: timestampSchema.parse("2026-12-06T12:00:00.000Z"),
  },
  branch,
  state: "planned",
  owner: null,
  note: null,
  at: timestampSchema.parse("2026-12-06T12:00:00.000Z"),
  added: null,
});

const WORKSPACE = { "/repo/pnpm-workspace.yaml": "packages:\n  - packages/*\n" };
const ON_MAIN: FakeCode = { branches: { main: MAIN_HEAD } };

/** A workspace with the plan in the working copy, and the branches `code` has. */
const keptWith = (code: FakeCode) =>
  workspace({
    files: { ...WORKSPACE, [`/repo/${PLAN.path}`]: "# slice-003: start it\n" },
    code,
  });

describe("the git commands again", () => {
  it("are asked of Code for a branch not made or with no commit, from what's recorded", async () => {
    // Arrange
    const fake = keptWith(ON_MAIN);

    // Act
    await printStartsAgain(fake.ctx, IN_REPO, [
      view({ kind: "not-made" }),
      view({ kind: "no-commit" }),
      view({ kind: "made", changed: false }),
      view({ kind: "merged" }),
      view({ kind: "onto-missing" }),
      view(null),
      { ...view({ kind: "not-made" }), started: null },
    ]);

    // Assert
    const again = { slice: "slice-003", branch: BRANCH, onto: MAIN_HEAD, plan: PLAN, into: null };
    // Not made: made; no commit of its own: switched to (cl-rp1's finding 2).
    expect(fake.startsAsked).toStrictEqual([
      { ...again, made: false },
      { ...again, made: true },
    ]);
    expect(fake.printed).toStrictEqual([]);
  });

  it("say first when the plan isn't in the working copy", async () => {
    // Arrange
    const fake = workspace({ files: WORKSPACE, code: ON_MAIN });

    // Act
    await printStartsAgain(fake.ctx, IN_REPO, [view({ kind: "not-made" })]);

    // Assert
    expect(fake.printed).toStrictEqual([
      `dalbo: slice-003's plan isn't at ${PLAN.path} in the working copy\n  git add needs it there`,
    ]);
    expect(fake.startsAsked).toHaveLength(1);
  });
});

describe("the git commands again, none to give", () => {
  it("are nothing outside a workspace", async () => {
    // Arrange
    const outside = fakeContext({});

    // Act
    await printStartsAgain(outside.ctx, IN_REPO, [view({ kind: "not-made" })]);

    // Assert
    expect(outside.startsAsked).toStrictEqual([]);
  });

  it("say, in words, when the branch to start on has gone, and give no commands (cl-rp1's finding 4)", async () => {
    // Arrange
    const fake = keptWith({ branches: {} });

    // Act
    await printStartsAgain(fake.ctx, IN_REPO, [view({ kind: "not-made" })]);

    // Assert
    expect(fake.printed).toStrictEqual([
      `dalbo: slice-003's branch ${BRANCH} can't be made: there's no branch main now, which it starts on\n  bring main back, then pnpm dalbo slices gives the git commands`,
    ]);
    expect(fake.startsAsked).toStrictEqual([]);
  });
});
