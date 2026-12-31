import { branchNameSchema, fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { planTitleSchema, shortNameSchema } from "#src/commands/planning/planLines.ts";
import type { CommandResult } from "#src/commands/result.ts";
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
  withPart,
  world,
  BRANCH_MAIN,
} from "#tests/helpers/git/startGit/bothWays.ts";
import { IN_REPO, WRITE } from "#tests/helpers/sliceCommands.ts";
import { PLAN, start } from "#tests/helpers/sliceStarting.ts";

/** A start by `--in` ends as one by hand does, however far an earlier try got (slice-044, START-01 and 03). */

const MAIN = branchNameSchema.parse("main");
const ok = <T>(result: CommandResult<T>) => {
  expect(result).toMatchObject({ success: true });
};

/** slice-001 started, its folder taken away, and a part of it added, whose branch is made already or not. */
const partIn = async (made: boolean) => {
  const at = await withPart();
  at.git.checkouts.delete(FOLDER);
  goneFrom(at, FOLDER);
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
    const hand = await world({ files });
    const into = await world({ files });

    // Act
    const first = await byHand(hand, given, BRANCH_MAIN);
    ok(first);
    const by = await byIn(into, given, {});
    ok(by);

    // Assert
    expect(endOf(into)).toStrictEqual(endOf(hand));
    expect(endOf(into).steps).toHaveLength(3);
    expect(endOf(into).states).toMatchObject([
      { sliceState: "planned" },
      { sliceState: "building" },
    ]);
  });

  it("end the same for a part, from its parent's branch, its own made already or not", async () => {
    // Arrange
    for (const made of [false, true]) {
      const hand = await partIn(made);
      const into = await partIn(made);

      // Act
      const first = await purposeByHand(hand, PART, BRANCH);
      ok(first);
      const purpose = await purposeIn(into, PART, FOLDER, WRITE);
      ok(purpose);

      // Assert
      expect(endOf(into)).toStrictEqual(endOf(hand));
    }
  });
});

describe("the two ways compared", () => {
  it("is seen to differ, by a step left out and by a row changed", async () => {
    // Arrange
    const hand = await world({});
    const into = await world({});
    const first = await byHand(hand, START, BRANCH_MAIN);
    ok(first);
    const by = await byIn(into, START, {});
    ok(by);

    // Act
    const end = endOf(into);
    const [, ...fewer] = end.steps;
    const states = end.states.map((row) => ({ ...row, note: "another" }));

    // Assert
    const other = endOf(hand);
    expect(end).toStrictEqual(other);
    expect({ ...end, steps: fewer }).not.toStrictEqual(other);
    expect({ ...end, states }).not.toStrictEqual(other);
  });
});

/** The commit a start says its branch was cut from; null where it was stopped or refused. */
const fromOf = (each: Awaited<ReturnType<typeof byIn>>) =>
  each.success && each.data.is === "ran" ? each.data.from : null;

const grown = new Map([[path("more.md"), fileTextSchema.parse("more")]]);

describe("a start by --in, stopped and run again as typed", () => {
  it.each([
    ["folder", ["git", "worktree", "add"], []],
    ["install", ["pnpm"], [grown]],
    ["branch", ["git", "switch"], [grown]],
    ["add-plan", ["git", "add"], [grown]],
    ["commit-plan", ["git", "commit"], [grown]],
    ["unmark-folder", ["git", "worktree", "unlock"], [grown]],
  ])("ends the same, stopped at %s, main moved on or not", async (at, words, since) => {
    // Arrange
    const whole = await world({});
    const still = await world({});
    const moved = await world({});
    const by = await byIn(whole, START, {});
    ok(by);
    still.git.failAt(...words);
    moved.git.failAt(...words);

    // Act
    const stillStopped = await byIn(still, START, {});
    const movedStopped = await byIn(moved, START, {});
    const stops = [stillStopped, movedStopped];
    for (const files of since) moved.git.grow(MAIN, files);
    const stillAgain = await byIn(still, START, {});
    const movedAgain = await byIn(moved, START, {});
    const agains = [stillAgain, movedAgain];

    // Assert
    expect(stops).toMatchObject([
      { data: { is: "stopped", at, said: "stopped here" } },
      { data: { at } },
    ]);
    for (const each of agains) ok(each);
    expect(agains.map((each) => fromOf(each))).toStrictEqual([fromOf(by), fromOf(by)]);
    const { steps: _steps, ...end } = endOf(whole);
    expect(endOf(still)).toMatchObject(end);
    expect(endOf(moved)).toMatchObject({ ...end, branches: [expect.anything(), end.branches[1]] });
  });
});

describe("a start by --in, gone on with", () => {
  it("goes on where the plan couldn't be written, and says why", async () => {
    // Arrange
    const at = await world({});
    const files = { ...at.ctx.files, writeText: () => Promise.reject(new Error("disk full")) };

    // Act
    const stopped = await byIn({ ...at, ctx: { ...at.ctx, files } }, START, {});
    const again = await byIn(at, START, {});

    // Assert
    expect(stopped).toMatchObject({
      data: { at: "write-plan", said: "disk full", folder: FOLDER },
    });
    ok(again);
  });

  it("finishes one started by hand that isn't being built yet, and leaves one that is", async () => {
    // Arrange
    const at = await world({});
    const started = await startSlice(at.ctx, IN_REPO, WRITE, START);
    ok(started);

    // Act
    const finished = await byIn(at, START, {});
    const again = await byIn(at, START, {});

    // Assert
    expect(finished).toMatchObject({ data: { is: "ran", already: ["write-start"] } });
    expect(codeOf(again)).toBe("SLICE_STARTED");
  });
});
