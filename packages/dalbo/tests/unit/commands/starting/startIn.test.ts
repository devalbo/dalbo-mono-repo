import { branchNameSchema, fileTextSchema, purposeSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { planTitleSchema, shortNameSchema } from "#src/commands/planFile.ts";
import type { CommandResult } from "#src/commands/result.ts";
import { defineSlice } from "#src/commands/sliceAdd.ts";
import { startSlice } from "#src/commands/sliceStart.ts";
import { path } from "#tests/helpers/fakeContext.ts";
import {
  BRANCH,
  byHand,
  byIn,
  codeOf,
  endOf,
  FOLDER,
  goneFrom,
  PART,
  purposeByHand,
  purposeIn,
  START,
  world,
} from "#tests/helpers/git/startGit/bothWays.ts";
import { asked, id, IN_REPO, WRITE } from "#tests/helpers/sliceCommands.ts";
import { PLAN, start } from "#tests/helpers/sliceStarting.ts";

/** A start by `--in` ends as one by hand does, however far an earlier try got (slice-044, START-01 and 03). */

const MAIN = branchNameSchema.parse("main");
const ok = <T>(result: CommandResult<T>) => {
  expect(result).toMatchObject({ success: true });
};

/** slice-001 started, its folder taken away, and a part of it added, whose branch is made already or not. */
const partIn = async (made: boolean) => {
  const at = await world();
  ok(await byIn(at));
  const purpose = purposeSchema.parse("verification");
  ok(await defineSlice(at.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001"), purpose })));
  at.git.checkouts.delete(FOLDER);
  goneFrom(at);
  const head = at.git.branches.get(BRANCH);
  if (made && head !== undefined) at.git.branches.set(branchNameSchema.parse(PART), head);
  return at;
};

describe("a start by hand and by --in", () => {
  it.each([
    ["a plan's file", START],
    ["a title", start({ title: planTitleSchema.parse("Plan the start of things") })],
    [
      "a short name",
      start({ planFrom: path("/drafts/new.md"), short: shortNameSchema.parse("other") }),
    ],
    ["a plan in the main checkout", start({ planFrom: path("/repo/plans/new.md") })],
  ])("end the same, from %s", async (_from, given) => {
    // Arrange
    const files = { "/repo/plans/new.md": PLAN };
    const [hand, into] = [await world({ files }), await world({ files })];

    // Act
    ok(await byHand(hand, given));
    ok(await byIn(into, given));

    // Assert
    expect(endOf(into)).toEqual(endOf(hand));
    expect(endOf(into).steps).toHaveLength(3);
    expect(endOf(into).states).toMatchObject([
      { sliceState: "planned" },
      { sliceState: "building" },
    ]);
  });

  it("end the same for a part, from its parent's branch, its own made already or not", async () => {
    // Arrange
    for (const made of [false, true]) {
      const [hand, into] = [await partIn(made), await partIn(made)];

      // Act
      ok(await purposeByHand(hand, PART, BRANCH));
      ok(await purposeIn(into, PART));

      // Assert
      expect(endOf(into)).toEqual(endOf(hand));
    }
  });
});

describe("the two ways compared", () => {
  it("is seen to differ, by a step left out and by a row changed", async () => {
    // Arrange
    const [hand, into] = [await world(), await world()];
    ok(await byHand(hand));
    ok(await byIn(into));

    // Act
    const end = endOf(into);
    const [, ...fewer] = end.steps;
    const states = end.states.map((row) => ({ ...row, note: "another" }));

    // Assert
    expect({ ...end, steps: fewer }).not.toEqual(endOf(hand));
    expect({ ...end, states }).not.toEqual(endOf(hand));
  });
});

const grown = new Map([[path("more.md"), fileTextSchema.parse("more")]]);

describe("a start by --in, stopped and run again as typed", () => {
  it.each([
    ["folder", ["git", "worktree", "add"]],
    ["install", ["pnpm"]],
    ["branch", ["git", "switch"]],
    ["add-plan", ["git", "add"]],
    ["commit-plan", ["git", "commit"]],
    ["unmark-folder", ["git", "worktree", "unlock"]],
  ])("ends the same, stopped at %s, main moved on or not", async (at, words) => {
    // Arrange
    const [whole, still, moved] = [await world(), await world(), await world()];
    ok(await byIn(whole));
    still.git.failAt(...words);
    moved.git.failAt(...words);

    // Act
    const stops = [await byIn(still), await byIn(moved)];
    if (at !== "folder") moved.git.grow(MAIN, grown);
    const agains = [await byIn(still), await byIn(moved)];

    // Assert
    expect(stops).toMatchObject([
      { data: { is: "stopped", at, said: "stopped here" } },
      { data: { at } },
    ]);
    for (const each of agains) ok(each);
    const { steps: _steps, ...end } = endOf(whole);
    expect(endOf(still)).toMatchObject(end);
    expect(endOf(moved)).toMatchObject({ ...end, branches: [expect.anything(), end.branches[1]] });
  });
});

describe("a start by --in, gone on with", () => {
  it("goes on where the plan couldn't be written, and says why", async () => {
    // Arrange
    const at = await world();
    const files = { ...at.ctx.files, writeText: () => Promise.reject(new Error("disk full")) };

    // Act
    const stopped = await byIn({ ...at, ctx: { ...at.ctx, files } });
    const again = await byIn(at);

    // Assert
    expect(stopped).toMatchObject({
      data: { at: "write-plan", said: "disk full", folder: FOLDER },
    });
    ok(again);
  });

  it("finishes one started by hand that isn't being built yet, and leaves one that is", async () => {
    // Arrange
    const at = await world();
    ok(await startSlice(at.ctx, IN_REPO, WRITE, START));

    // Act
    const finished = await byIn(at);
    const again = await byIn(at);

    // Assert
    expect(finished).toMatchObject({ data: { is: "ran", already: ["write-start"] } });
    expect(codeOf(again)).toBe("SLICE_STARTED");
  });
});
