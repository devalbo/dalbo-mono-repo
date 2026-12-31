import {
  CHECK_PURPOSE_VARIABLE,
  CHECK_RUN_VARIABLE,
  type Checked,
  checkRunSchema,
  type CheckRunStarting,
  poolWorkspaceSchema,
  suiteStartingSchema,
} from "dalbo-shared-dalbo-folder";
import { shownWords } from "dalbo-brands";
import { branchNameSchema, commitSchema, filePathSchema } from "dalbo-facts";
import { VersionControlFailedError } from "dalbo-version-control";
import { describe, expect, it, vi } from "vitest";
import {
  type Abandoned,
  CHECK_RUN_USAGE,
  checkRun,
  type CheckRunNeeds,
  exitOf,
  type RunExit,
} from "#src/runs/checkRun.ts";

/** The command that starts a run's suites, on needs in memory (slice-031h2, Design 1). */

const ID = checkRunSchema.shape.id.parse("7f1c7c52-7d0f-4a52-9c39-0f0a1b2c3d4e");
const HEAD = "a".repeat(40);
const CWD = filePathSchema.parse("/repo/packages");
const failed = () => Promise.reject(new VersionControlFailedError(shownWords("it broke")));
/** A repo with all committed, on a branch. */
const FOLDER: CheckRunNeeds["folder"] = {
  top: () => Promise.resolve(filePathSchema.parse("/repo")),
  at: () => Promise.resolve(commitSchema.parse(HEAD)),
  onBranch: () => Promise.resolve({ is: "named", branch: branchNameSchema.parse("slice-one") }),
  changed: () => Promise.resolve([]),
};
const TYPED = ["check", "--", "moon", "run", ":lint"];

/** What the command was given to do, and did. */
const needsWith = (given: Partial<CheckRunNeeds>, abandoned: readonly Abandoned[]) => {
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
    cwd: CWD,
    folder: FOLDER,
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
      const { needs, started } = needsWith({}, []);

      // Act
      await checkRun(typed, needs);

      // Assert
      expect(started.mock.calls).toMatchObject([[{ command }]]);
    },
  );

  it("has its row, runs its command with the run's id, and ends with the command's exit", async () => {
    // Arrange
    const { needs, shared, started, ended, run, say } = needsWith(
      {
        env: { PATH: "/bin", [CHECK_PURPOSE_VARIABLE]: "the candidate of slice-044" },
      },
      [],
    );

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
    const { needs, say } = needsWith({}, [{ suite }]);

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
  it.each<readonly [ReturnType<typeof String.raw>, Partial<typeof FOLDER>, Partial<Checked>]>([
    [
      "something isn't committed",
      { changed: () => Promise.resolve([filePathSchema.parse("a.ts")]) },
      { uncommitted: 1 },
    ],
    ["it's on no branch", { onBranch: () => Promise.resolve(null) }, { branch: null }],
    [
      "its branch has a name that can only be shown",
      { onBranch: () => Promise.resolve({ is: "in-words", words: shownWords("feat/x#1") }) },
      { branch: null },
    ],
  ])("says so in its row where %s", async (_where, said, row) => {
    // Arrange
    const { needs, shared } = needsWith({ folder: { ...FOLDER, ...said } }, []);

    // Act
    await checkRun(TYPED, needs);

    // Assert
    expect(shared.mock.calls).toMatchObject([[row]]);
  });
});

describe("what a check's run asks", () => {
  it("asks of the folder it's run in, and of every file", async () => {
    // Arrange
    const changed = vi.fn<(typeof FOLDER)["changed"]>(() => Promise.resolve([]));
    const { needs } = needsWith({ folder: { ...FOLDER, changed } }, []);

    // Act
    await checkRun(TYPED, needs);

    // Assert
    expect(changed).toHaveBeenCalledExactlyOnceWith(CWD, {
      within: [],
      but: [],
      ignoredToo: false,
    });
  });

  it("says nothing of what can't be told, as the commit in a repo with none", async () => {
    // Arrange
    const none = { at: failed, onBranch: failed, changed: failed };
    const { needs, shared } = needsWith({ folder: { ...FOLDER, ...none } }, []);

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
    const { needs, shared, run } = needsWith({ env: { [CHECK_RUN_VARIABLE]: ID } }, []);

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
    [
      "a folder that's no repo",
      TYPED,
      { folder: { ...FOLDER, top: () => Promise.resolve(null) } },
      "it can't be told which repo",
    ],
    [
      "a folder that can't be asked about",
      TYPED,
      { folder: { ...FOLDER, top: failed } },
      "it can't be told which repo",
    ],
  ])("isn't started, with %s", async (_what, typed, given, why) => {
    // Arrange
    const { needs, shared, run, say } = needsWith(given, []);

    // Act
    const exit = await checkRun(typed, needs);

    // Assert
    expect(exit).toBe(2);
    expect(shared).not.toHaveBeenCalled();
    expect(run).not.toHaveBeenCalled();
    expect(say.mock.calls).toStrictEqual([[expect.stringContaining(why)]]);
  });
});

describe("a fault of our own as it asks what's checked", () => {
  it("is let through, and no run is started", async () => {
    // Arrange
    const ours = new TypeError("a fault of ours");
    const at = () => Promise.reject(ours);
    const { needs, run } = needsWith({ folder: { ...FOLDER, at } }, []);

    // Act
    const exit = checkRun(TYPED, needs);

    // Assert
    await expect(exit).rejects.toBe(ours);
    expect(run).not.toHaveBeenCalled();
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
