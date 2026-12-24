import { branchNameSchema, type FilePath, filePathSchema, fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { toolArgSchema, toolSchema } from "#src/adapters/ports.ts";
import { planTitleSchema, shortNameSchema } from "#src/commands/planFile.ts";
import { startSlice } from "#src/commands/sliceStart.ts";
import { path } from "#tests/helpers/fakeContext.ts";
import {
  allOf,
  BRANCH,
  byHand,
  byIn,
  endOf,
  FOLDER,
  MARK,
  PART,
  PLAN_PATH,
  purposeByHand,
  purposeIn,
  START,
  world,
  type World,
} from "#tests/helpers/git/startGit/bothWays.ts";
import { asked, id, IN_REPO, WRITE } from "#tests/helpers/sliceCommands.ts";
import { PLAN, start } from "#tests/helpers/sliceStarting.ts";
import { defineSlice } from "#src/commands/sliceAdd.ts";
import { purposeSchema } from "dalbo-facts";

const TOOL = toolSchema.parse("git");
const WORD = toolArgSchema;
const MAIN = branchNameSchema.parse("main");
const ok = (result: { readonly success: boolean }) => {
  expect(result).toMatchObject({ success: true });
};
const codeOf = (result: Awaited<ReturnType<typeof byIn>>) =>
  result.success ? result.data.is : result.error.code;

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
    const part = async (made: boolean) => {
      const at = await world();
      ok(await byHand(at));
      ok(
        await defineSlice(
          at.ctx,
          IN_REPO,
          WRITE,
          asked({ parent: id("slice-001"), purpose: purposeSchema.parse("verification") }),
        ),
      );
      at.git.checkouts.pop();
      for (const file of at.files.keys()) if (file.startsWith(`${FOLDER}/`)) at.files.delete(file);
      const head = at.git.branches.get(BRANCH);
      if (made && head !== undefined) at.git.branches.set(branchNameSchema.parse(PART), head);
      return at;
    };

    for (const made of [false, true]) {
      const [hand, into] = [await part(made), await part(made)];

      // Act
      ok(await purposeByHand(hand, PART, BRANCH));
      ok(await purposeIn(into, PART));

      // Assert
      expect(endOf(into)).toEqual(endOf(hand));
    }
  });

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
    agains.forEach(ok);
    const { steps: _steps, ...end } = endOf(whole);
    expect(endOf(still)).toMatchObject(end);
    expect(endOf(moved)).toMatchObject({ ...end, branches: [expect.anything(), end.branches[1]] });
  });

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
