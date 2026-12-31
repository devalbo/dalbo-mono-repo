import {
  blobSchema,
  branchNameSchema,
  commitSchema,
  filePathSchema,
  planPathSchema,
  sliceIdSchema,
} from "dalbo-facts";
import type { DoSteps, SliceStartAsked, StartSteps } from "dalbo-version-control";
import { describe, expect, it } from "vitest";
import { gitBranches } from "dalbo-version-control-git";
import { ended, printed, scripted } from "#tests/helpers/scriptedGit.ts";
import { failureOf, valueOf } from "dalbo-version-control/shared-test";

/** A slice's branch in git: what it began with, and its start's steps given to whoever takes them. */

const HERE = filePathSchema.parse("/r");
const HEAD = "0123456789abcdef0123456789abcdef01234567";
const OLDEST = "fedcba9876543210fedcba9876543210fedcba98";
const FIRST = "1".repeat(40);
const PARENT = "2".repeat(40);
const BLOB = "3".repeat(40);
const ZERO = "0".repeat(40);
const MAIN = branchNameSchema.parse("main");
const SLICE = branchNameSchema.parse("slice-003-some-short-name");

const SLICE_HEAD = `--no-replace-objects rev-parse --verify --quiet refs/heads/${SLICE}`;
const MAIN_HEAD = "--no-replace-objects rev-parse --verify --quiet refs/heads/main";
const OWN = `--no-replace-objects rev-list --reverse --first-parent refs/heads/${SLICE} ^refs/heads/main`;
const BEFORE = `--no-replace-objects rev-parse --verify ${FIRST}^`;
const DIFF = `--no-replace-objects diff-tree -r -z --no-abbrev --no-commit-id --ignore-submodules=none --diff-filter=A ${PARENT} ${FIRST}`;
const NONE = ended(1, "");
const BOTH = { [SLICE_HEAD]: printed(`${HEAD}\n`), [MAIN_HEAD]: printed(`${OLDEST}\n`) };
/** Its own first commit, and that commit's parent. */
const BEGUN = {
  ...BOTH,
  [OWN]: printed(`${FIRST}\n${HEAD}\n`),
  [BEFORE]: printed(`${PARENT}\n`),
};

const nobody: DoSteps = () => Promise.reject(new Error("no start's asked for"));
/** What the branch began with, by a git that answers so. */
const beganBy = (script: Parameters<typeof scripted>[0]) =>
  gitBranches(scripted(script).runner, nobody).sliceStart(HERE, SLICE, MAIN);

describe("what a slice's branch began with", () => {
  it.each([
    ["missing", { [SLICE_HEAD]: NONE }],
    ["onto-missing", { ...BOTH, [MAIN_HEAD]: NONE }],
    ["empty", { ...BOTH, [OWN]: printed("") }],
  ])("is %s", async (kind, script) => {
    // Act
    const began = await valueOf(beganBy(script));

    // Assert
    expect(began).toStrictEqual({ kind });
  });

  it("is its first commit, that commit's parent, and the files it added", async () => {
    // Arrange
    const one = `:000000 100644 ${ZERO} ${BLOB} A\0docs/a plan.md\0`;
    const two = `:000000 100644 ${ZERO} ${OLDEST} A\0with space.md\0`;

    // Act
    const began = await valueOf(beganBy({ ...BEGUN, [DIFF]: printed(one + two) }));

    // Assert
    expect(began).toStrictEqual({
      kind: "began",
      commit: FIRST,
      parent: PARENT,
      added: [
        { path: "docs/a plan.md", blob: BLOB },
        { path: "with space.md", blob: OLDEST },
      ],
    });
  });
});

describe("a branch whose beginning can't be read", () => {
  it.each([
    [
      "a first commit with no parent",
      { ...BEGUN, [BEFORE]: ended(128, "fatal: Needed a single revision") },
      `rev-parse --verify ${FIRST}^ failed (exit 128): fatal: Needed a single revision`,
    ],
    [
      "output it can't account for",
      { ...BEGUN, [DIFF]: printed(`:000000 100644 ${ZERO} ${BLOB} M\0b.md\0`) },
      "output that isn't only files added",
    ],
    ["git failing", { [SLICE_HEAD]: ended(128, "fatal: bad object") }, "fatal: bad object"],
  ])("fails: %s", async (_what, script, words) => {
    // Act
    const asking = beganBy(script);

    // Assert
    await expect(failureOf(asking)).resolves.toContain(words);
  });
});

const ASKED: SliceStartAsked = {
  slice: sliceIdSchema.parse("slice-003"),
  branch: SLICE,
  onto: commitSchema.parse(HEAD),
  plan: { path: planPathSchema.parse("docs/a plan.md"), blob: blobSchema.parse(BLOB) },
  made: false,
  into: null,
};

/** Takes a start's steps, and keeps them. */
const keeping = () => {
  const taken: StartSteps[] = [];
  const take: DoSteps = (steps) => {
    taken.push(steps);
    return Promise.resolve({ is: "printed" });
  };
  return { taken, take };
};

describe("a slice's start", () => {
  it("has its steps taken by whoever takes them by hand, and asks git nothing itself", async () => {
    // Arrange
    const { runner, seen } = scripted({});
    const { taken, take } = keeping();

    // Act
    const done = await gitBranches(runner, take).startSlice(HERE, ASKED);

    // Assert
    expect(done).toStrictEqual({ is: "printed" });
    expect(taken[0]?.map(({ kind }) => kind)).toStrictEqual([
      "write-plan",
      "branch",
      "add-plan",
      "commit-plan",
    ]);
    expect(seen).toHaveLength(0);
  });

  it("has them taken by what it's handed, where it's handed one", async () => {
    // Arrange
    const { taken, take } = keeping();

    // Act
    await gitBranches(scripted({}).runner, nobody).startSlice(HERE, ASKED, take);

    // Assert
    expect(taken).toHaveLength(1);
  });
});
