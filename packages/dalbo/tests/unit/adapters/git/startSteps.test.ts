import {
  blobSchema,
  branchNameSchema,
  commitSchema,
  planPathSchema,
  sliceIdSchema,
} from "dalbo-facts";
import type { ShownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { printSteps } from "#src/adapters/git/printSteps.ts";
import {
  type StartStep,
  type StartSteps,
  startStepsSchema,
  type stepWordSchema,
} from "#src/adapters/git/startSteps.contract.ts";
import { stepsFor } from "#src/adapters/git/stepsFor.ts";
import { path } from "#tests/helpers/fakeContext.ts";

const AT = path("/w/dalbo");
const SLICE = sliceIdSchema.parse("slice-044");
const ONTO = commitSchema.parse("a".repeat(40));
const ASKED = {
  slice: SLICE,
  branch: branchNameSchema.parse("slice-044-start"),
  onto: ONTO,
  plan: {
    path: planPathSchema.parse("docs/dalbo/plans/slice-044-start.md"),
    blob: blobSchema.parse("b".repeat(40)),
  },
  made: false,
  into: null,
};

const kindsOf = (steps: StartSteps) => steps.map(({ kind }) => kind);
const step = (kind: StartStep["kind"]) =>
  kind === "write-plan"
    ? { does: "write", kind, at: AT, ...ASKED.plan }
    : { does: "run", kind, at: AT, program: "git", words: [], given: {} };

/** Why a list of steps of these kinds is refused; none where it's taken. */
const whyNot = (kinds: readonly StartStep["kind"][]) =>
  startStepsSchema
    .safeParse(kinds.map((kind) => step(kind)))
    .error?.issues.map(({ message }) => message) ?? [];

describe("a start's steps", () => {
  it("write the plan, make the branch, add the plan and commit it, each where it was asked", () => {
    // Arrange, Act
    const steps = stepsFor(AT, ASKED);

    // Assert
    expect(kindsOf(steps)).toEqual(["write-plan", "branch", "add-plan", "commit-plan"]);
    expect(steps.every(({ at }) => at === AT)).toBe(true);
    expect(steps[0]).toMatchObject({ does: "write", ...ASKED.plan });
  });

  it("are the branch alone, with no plan", () => {
    // Arrange
    const asked = { ...ASKED, plan: null };

    // Act
    const steps = stepsFor(AT, asked);

    // Assert
    expect(steps).toMatchObject([
      { kind: "branch", program: "git", words: ["switch", "-c", ASKED.branch, ONTO] },
    ]);
  });
});

describe("a list of a start's steps", () => {
  it.each<readonly [readonly StartStep["kind"][]]>([
    [["branch"]],
    [["write-plan", "branch", "add-plan", "commit-plan"]],
    [["folder", "install", "branch", "unmark-folder"]],
  ])("is taken as %j", (kinds) => {
    // Arrange, Act, Assert
    expect(whyNot(kinds)).toEqual([]);
  });

  it.each<readonly [readonly StartStep["kind"][], z.input<typeof stepWordSchema>]>([
    [["branch", "branch"], "each kind once, in order"],
    [["unmark-folder", "folder", "branch"], "each kind once, in order"],
    [["folder", "unmark-folder"], "a start makes a branch"],
    [
      ["branch", "add-plan", "commit-plan"],
      "a plan is written, added and committed, or there's none",
    ],
    [["install", "branch"], "an install is in a folder that's made"],
    [["folder", "branch"], "a folder that's made is marked, and unmarked at the end"],
  ])("is refused as %j: %s", (kinds, why) => {
    // Arrange, Act, Assert
    expect(whyNot(kinds)).toEqual([why]);
  });
});

describe("a start's steps, printed", () => {
  it("says it printed them, and leaves out the plan's file, which dalbo writes itself", async () => {
    // Arrange
    const printed: ShownWords[] = [];
    const print = printSteps(
      (words) => {
        printed.push(words);
      },
      (_style, words) => words,
    );

    // Act
    const done = await print(stepsFor(AT, ASKED));

    // Assert
    expect(done).toEqual({ is: "printed" });
    expect(printed[0]?.split("\n")).toHaveLength(4);
  });
});
