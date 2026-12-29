import {
  CHECK_PURPOSE_VARIABLE,
  CHECK_RUN_VARIABLE,
  type Checked,
  checkRunSchema,
  type CheckRunStarting,
  poolWorkspaceSchema,
  suiteStartingSchema,
} from "dalbo-shared-dalbo-folder";
import { describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import {
  type Abandoned,
  CHECK_RUN_USAGE,
  checkRun,
  type CheckRunNeeds,
  exitOf,
  gitSaidSchema,
  type RunExit,
} from "#src/runs/checkRun.ts";

/** The command that starts a run's suites, on needs in memory (slice-031h2, Design 1). */

const ID = checkRunSchema.shape.id.parse("7f1c7c52-7d0f-4a52-9c39-0f0a1b2c3d4e");
const HEAD = "a".repeat(40);
type Said = z.input<typeof gitSaidSchema>;
const GIT = new Map<Said, Said>([
  ["rev-parse --show-toplevel", "/repo"],
  ["rev-parse HEAD", HEAD],
  ["branch --show-current", "slice-one"],
  ["status --porcelain", ""],
]);
const TYPED = ["check", "--", "moon", "run", ":lint"];

/** What the command was given to do, and did. */
const needsWith = (
  given: Partial<CheckRunNeeds> = {},
  git: typeof GIT = GIT,
  abandoned: readonly Abandoned[] = [],
) => {
  const ended = vi.fn<(exit: RunExit) => readonly Abandoned[]>().mockReturnValue(abandoned);
  const started = vi.fn<(run: CheckRunStarting) => typeof ID>().mockReturnValue(ID);
  const shared = vi
    .fn<(checked: Checked) => ReturnType<CheckRunNeeds["shared"]>>()
    .mockReturnValue({ checkRunStarting: started, checkRunEnding: ended });
  const run = vi.fn<CheckRunNeeds["run"]>().mockResolvedValue(3);
  const say = vi.fn<CheckRunNeeds["say"]>();
  const needs: CheckRunNeeds = {
    env: { PATH: "/bin" },
    workspace: () => poolWorkspaceSchema.parse("dalbo-mono-repo"),
    git: (...words) => gitSaidSchema.nullable().parse(git.get(words.join(" ")) ?? null),
    shared,
    run,
    say,
    ...given,
  };
  return { needs, shared, started, ended, run, say };
};

describe("a check's run", () => {
  it.each([
    [["check:all", "--", "node", "check.ts", "check:all", "--cached"], "check:all:cached"],
    [["check:all", "--", "node", "check.ts", "check:all"], "check:all"],
    [["check", "--", "node", "check.ts", "check", "--cached"], "check"],
  ])(
    "typed as %j has a row that says %s, so one from the cache isn't taken for a whole check",
    async (typed, command) => {
      // Arrange
      const { needs, started } = needsWith();

      // Act
      await checkRun(typed, needs);

      // Assert
      expect(started.mock.calls).toMatchObject([[{ command }]]);
    },
  );

  it("has its row, runs its command with the run's id, and ends with the command's exit", async () => {
    // Arrange
    const { needs, shared, started, ended, run, say } = needsWith({
      env: { PATH: "/bin", [CHECK_PURPOSE_VARIABLE]: "the candidate of slice-044" },
    });

    // Act
    const exit = await checkRun(TYPED, needs);

    // Assert
    expect(exit).toBe(3);
    expect({ started: started.mock.calls, shared: shared.mock.calls }).toStrictEqual({
      started: [
        [{ command: "check", purpose: "the candidate of slice-044", workspace: "dalbo-mono-repo" }],
      ],
      shared: [[{ folder: "/repo", branch: "slice-one", commit: HEAD, uncommitted: 0 }]],
    });
    expect(run.mock.calls).toStrictEqual([
      [["moon", "run", ":lint"], { ...needs.env, [CHECK_RUN_VARIABLE]: ID }],
    ]);
    expect(ended.mock.calls).toStrictEqual([[3]]);
    expect(say).not.toHaveBeenCalled();
  });
});

describe("a check's run with a suite somebody else ended", () => {
  it("names it as it ends, and says it's no failed test", async () => {
    // Arrange
    const { package: name, tests } = suiteStartingSchema.shape;
    const suite = { package: name.parse("dalbo"), tests: tests.parse("scenarios"), done: 12 };
    const { needs, say } = needsWith({}, GIT, [{ suite }]);

    // Act
    await checkRun(TYPED, needs);

    // Assert
    expect(say.mock.calls).toStrictEqual([
      [
        "check-run: dalbo:scenarios was ended as abandoned, after 12 of its parts: not a failed test. Run it again",
      ],
    ]);
  });
});

describe("what a check's run is of", () => {
  it.each<readonly [Said, readonly (readonly [Said, Said])[], Partial<Checked>]>([
    ["something isn't committed", [["status --porcelain", " M a.ts"]], { uncommitted: 1 }],
    ["no branch is checked out", [["branch --show-current", ""]], { branch: null }],
  ])("says so in its row where %s", async (_where, said, row) => {
    // Arrange
    const { needs, shared } = needsWith({}, new Map([...GIT, ...said]));

    // Act
    await checkRun(TYPED, needs);

    // Assert
    expect(shared.mock.calls).toMatchObject([[row]]);
  });

  it("says nothing of the commit where git gives none, as in a repo with no commit", async () => {
    // Arrange
    const { needs, shared } = needsWith(
      {},
      new Map<Said, Said>([["rev-parse --show-toplevel", "/repo"]]),
    );

    // Act
    await checkRun(TYPED, needs);

    // Assert
    expect(shared.mock.calls).toStrictEqual([
      [{ folder: "/repo", branch: null, commit: null, uncommitted: null }],
    ]);
  });
});

describe("a check's run that isn't one of its own", () => {
  it("is part of the run it was started in, with no row", async () => {
    // Arrange
    const { needs, shared, run } = needsWith({ env: { [CHECK_RUN_VARIABLE]: ID } });

    // Act
    const exit = await checkRun(TYPED, needs);

    // Assert
    expect(exit).toBe(3);
    expect(shared).not.toHaveBeenCalled();
    expect(run.mock.calls).toStrictEqual([[["moon", "run", ":lint"], needs.env]]);
  });

  it.each([
    ["no command", ["check"], {}, CHECK_RUN_USAGE],
    ["nothing after the dashes", ["check", "--"], {}, CHECK_RUN_USAGE],
    ["no dashes", ["check", "moon", "run"], {}, CHECK_RUN_USAGE],
    ["a purpose of two lines", TYPED, { env: { [CHECK_PURPOSE_VARIABLE]: "a\nb" } }, "purpose"],
    ["a folder that's no repo", TYPED, { git: () => null }, "git can't say which repo"],
  ])("isn't started, with %s", async (_what, typed, given, why) => {
    // Arrange
    const { needs, shared, run, say } = needsWith(given);

    // Act
    const exit = await checkRun(typed, needs);

    // Assert
    expect(exit).toBe(2);
    expect(shared).not.toHaveBeenCalled();
    expect(run).not.toHaveBeenCalled();
    expect(say.mock.calls).toStrictEqual([[expect.stringContaining(why)]]);
  });
});

describe("what a command ended with", () => {
  it.each([
    [{ code: 0, signal: null }, 0],
    [{ code: 1, signal: null }, 1],
    [{ code: null, signal: 9 }, 137],
  ])("%o is %i", (ended, exit) => {
    // Act, Assert
    expect(exitOf(ended)).toBe(exit);
  });
});
