import { agentSchema, branchNameSchema, fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { startPurpose } from "#src/commands/slicePurpose.ts";
import { startedFrom } from "#src/commands/starting/startedFrom.ts";
import { path } from "#tests/helpers/fakeContext.ts";
import { IN_REPO, WRITE } from "#tests/helpers/sliceCommands.ts";
import {
  BRANCH,
  byIn,
  FOLDER,
  PART,
  purposeAsked,
  purposeIn,
  refusal,
  withPart,
  world,
  START,
} from "#tests/helpers/git/startGit/bothWays.ts";

/** The commit a start's branch is from, as its last lines give it (slice-044's amendment): `main` moves on, and it doesn't. */

const MAIN = branchNameSchema.parse("main");
const REPO = path("/repo");

describe("the commit a start's branch is from", () => {
  it("is main's as it is now, for a branch still to be made", async () => {
    // Arrange
    const at = await world({});
    const now = at.git.grow(MAIN, new Map());

    // Act
    const from = await startedFrom(at.ctx, REPO, { branch: BRANCH, onto: MAIN, ontoCommit: now });

    // Assert
    expect(from).toBe(now);
  });

  it.each([
    ["with its plan's commit", ["worktree", "unlock"]],
    ["with nothing on it yet", ["add"]],
  ])("is where it began, for a branch there already %s", async (_with, stop) => {
    // Arrange
    const at = await world({});
    const began = at.git.branches.get(MAIN);
    at.git.failAt("git", ...stop);
    await byIn(at, START, {});
    const now = at.git.grow(MAIN, new Map());

    // Act
    const from = await startedFrom(at.ctx, REPO, { branch: BRANCH, onto: MAIN, ontoCommit: now });

    // Assert
    expect(from).toBe(began);
    expect(from).not.toBe(now);
  });
});

const PART_IN = path(`${FOLDER}-part`);

describe("a purpose subslice's start by hand", () => {
  it("gives where its branch began, though its parent's has moved on since", async () => {
    // Arrange
    const at = await withPart();
    const began = at.git.grow(BRANCH, new Map());
    at.git.branches.set(branchNameSchema.parse(PART), began);
    const now = at.git.grow(BRANCH, new Map([[path("more.md"), fileTextSchema.parse("more")]]));

    // Act
    const started = await startPurpose(at.ctx, IN_REPO, WRITE, purposeAsked(PART));

    // Assert
    expect(started).toMatchObject({ data: { from: began } });
    expect(began).not.toBe(now);
  });
});

describe("a purpose subslice's start by --in", () => {
  it("goes on in its own folder, stopped before its branch was made", async () => {
    // Arrange
    const at = await withPart();
    at.git.failAt("git", "switch");

    // Act
    const stopped = await purposeIn(at, PART, PART_IN, WRITE);
    const again = await purposeIn(at, PART, PART_IN, WRITE);

    // Assert
    expect(stopped).toMatchObject({ data: { is: "stopped", at: "branch" } });
    expect(again).toMatchObject({ data: { is: "ran", already: ["folder"] } });
  });

  it("is refused where its parent's branch isn't there", async () => {
    // Arrange
    const at = await withPart();
    at.git.branches.delete(BRANCH);

    // Act
    const result = await purposeIn(at, PART, PART_IN, WRITE);

    // Assert
    expect(refusal(result)?.code).toBe("BRANCH_NOT_FOUND");
  });

  it("is refused where somebody else started it", async () => {
    // Arrange
    const at = await withPart();
    await startPurpose(at.ctx, IN_REPO, WRITE, purposeAsked(PART));
    const args = { ...WRITE, author: agentSchema.parse("cl-rv1") };

    // Act
    const result = await purposeIn(at, PART, PART_IN, args);

    // Assert
    expect(refusal(result)?.message).toContain("this run's author is cl-rv1, not devalbo");
  });
});
