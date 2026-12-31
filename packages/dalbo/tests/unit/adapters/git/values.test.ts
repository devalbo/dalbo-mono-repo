import { inspect } from "node:util";
import {
  branchNameSchema,
  commitSchema,
  filePathSchema,
  fileTextSchema,
  planPathSchema,
} from "dalbo-facts";
import {
  checkpointPathSchema,
  checkpointSubjectSchema,
  EVERYWHERE,
  stagedTreeSchema,
} from "dalbo-version-control";
import { answers, failsBy } from "dalbo-version-control/shared-test";
import { describe, expect, it } from "vitest";
import { valueOf } from "#src/adapters/git/values.ts";
import { gitAnswers, gitAsked, gitBranchesBy } from "#src/adapters/git/git.ts";

/** What dalbo's commands are given of version control: the answer alone, or the one throw, as it has always been printed (slice-057o). */

const CWD = filePathSchema.parse("/repo");
const COMMIT = commitSchema.parse("a".repeat(40));

describe("a question of version control's, for dalbo's commands", () => {
  it("gives its answer alone, none too", async () => {
    // Act
    const given = await Promise.all([valueOf(answers("main")), valueOf(answers(null))]);

    // Assert
    expect(given).toStrictEqual(["main", null]);
  });

  it("ends the command where it failed, in the system's words, under the name it's printed with", async () => {
    // Act
    const error = await valueOf(failsBy("git log failed (exit 128): it broke")).catch(inspect);

    // Assert
    expect(error).toMatch(/^VersionControlFailedError: git log failed \(exit 128\): it broke\n/u);
  });

  it("ends it where the commit isn't here, naming it", async () => {
    // Act
    const error = await valueOf(Promise.resolve({ is: "commit-unknown", commit: COMMIT })).catch(
      inspect,
    );

    // Assert
    expect(error).toMatch(new RegExp(`^CommitUnknownError: no commit ${COMMIT} here\n`, "u"));
  });
});

const CANT = { run: () => Promise.reject(new Error("spawn git ENOENT")) };
const MAIN = branchNameSchema.parse("main");
const FILE = filePathSchema.parse("a.md");
const { workingFolder, history, depths, startLooks, checkpoints, merges } = gitAsked(CANT);
const branches = gitBranchesBy(CANT, () => Promise.resolve({ is: "printed" }));
const PATHS = [checkpointPathSchema.parse(FILE)];
const EACH = {
  top: () => workingFolder.top(CWD),
  at: () => workingFolder.at(CWD),
  onBranch: () => workingFolder.onBranch(CWD),
  files: () => workingFolder.files(CWD),
  keeps: () => workingFolder.keeps(CWD, FILE),
  changed: () => workingFolder.changed(CWD, EVERYWHERE),
  unsettled: () => workingFolder.unsettled(CWD),
  whichRepo: () => history.whichRepo(CWD),
  isWhole: () => history.isWhole(CWD),
  "history's headOf": () => history.headOf(CWD, MAIN),
  sharedHeadOf: () => history.sharedHeadOf(CWD, MAIN),
  beenAt: () => history.beenAt(CWD, MAIN, COMMIT),
  partedFrom: () => history.partedFrom(CWD, MAIN),
  leftAt: () => history.leftAt(CWD, COMMIT),
  said: () => history.said(CWD, COMMIT, COMMIT),
  steps: () => history.steps(CWD, null),
  has: () => history.has(CWD, MAIN, FILE),
  textsAt: () => history.textsAt(CWD, COMMIT, [FILE]),
  filesAt: () => history.filesAt(CWD, COMMIT, FILE),
  hashOf: () => depths.hashOf(CWD, fileTextSchema.parse("a")),
  sliceStart: () => branches.sliceStart(CWD, MAIN, MAIN),
  branchesAt: () =>
    branches.branchesAt(CWD, [
      {
        branch: MAIN,
        onto: MAIN,
        plan: planPathSchema.parse("docs/dalbo/plans/slice-003-start-it.md"),
      },
    ]),
  worktrees: () => startLooks.worktrees(CWD),
  branchHas: () => startLooks.branchHas(CWD, MAIN, MAIN),
  state: () => checkpoints.state(CWD),
  "checkpoints' changed": () => checkpoints.changed(CWD, PATHS),
  stage: () => checkpoints.stage(CWD, PATHS, () => true),
  commit: () =>
    checkpoints.commit(CWD, checkpointSubjectSchema.parse("one"), stagedTreeSchema.parse(COMMIT)),
  unstage: () => checkpoints.unstage(CWD),
  "merges' headOf": () => merges.headOf(CWD, MAIN),
  between: () => merges.between(CWD, COMMIT, COMMIT),
};

describe("each question a command of dalbo's asks, where git can't be started", () => {
  it.each(Object.entries(EACH))("%s ends the command, and says so", async (_name, ask) => {
    // Act, Assert
    await expect(ask()).rejects.toThrow("couldn't be started in /repo: spawn git ENOENT");
  });
});

describe("version control's answers as they are, for a program that says what it does without one", () => {
  it("give a failure back, whichever is asked", async () => {
    // Arrange
    const asked = gitAnswers(CANT);

    // Act
    const came = await Promise.all([
      asked.workingFolder.at(CWD),
      asked.history.headOf(CWD, MAIN),
      asked.changedSince(CWD, COMMIT),
      asked.readAt(CWD),
    ]);

    // Assert
    expect(came.map(({ is }) => is)).toStrictEqual(["failed", "failed", "failed", "failed"]);
  });
});
