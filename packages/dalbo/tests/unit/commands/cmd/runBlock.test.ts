import { type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import type { Context, ProcessOutput } from "#src/adapters/ports.ts";
import { type DalboFacts, FACTS, type FactType, commitSchema } from "dalbo-facts";
import { memoryStore } from "dalbo-facts/shared-test";
import { type Fake, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { cli } from "#tests/helpers/cli.ts";
import { out } from "#tests/helpers/git/scriptedGit.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";

/** `dalbo cmd` (slice-013a, Designs 6 and 11; implementation, chosen 8 and 9): a block run and kept. */

const HEAD = commitSchema.parse("1".repeat(40));

/** The rows of a kind the fake's SQLite holds, as its store lists them. */
const rowsOf = <K extends FactType<DalboFacts>>(fake: Fake, type: K) =>
  memoryStore({ facts: FACTS, rows: fake.rows.sqlite }, null, {}).list(type);

/** The fake, git answering each line in turn from `answers`, the arguments it was asked kept. */
const withGit = (fake: Fake, answers: readonly ProcessOutput[]) => {
  const asked: ShownWords[] = [];
  const left = [...answers];
  const processes: Context["processes"] = {
    ...fake.ctx.processes,
    run: (tool, args, cwd) => {
      asked.push(shownWords(`${tool} ${args.join(" ")} in ${cwd}`));
      return Promise.resolve(left.shift() ?? out("", 0, ""));
    },
  };
  return { fake: { ...fake, ctx: { ...fake.ctx, processes } }, asked };
};

const LINES = [
  "echo dalbo: run blk-1",
  "pnpm dalbo slice add --name one",
  "dalbo slices",
  "echo dalbo: end blk-1",
];

describe("a block run, a line at a time", () => {
  it("runs every line, and keeps its run: a stage a line, each dalbo line's row naming it", async () => {
    // Arrange
    const fake = workspace({ code: { head: HEAD } });

    // Act
    const ran = await cli(fake, "cmd", "blk-1", ...LINES);

    // Assert
    expect([ran.code, ran.printed[0], ran.printed.at(-1)]).toStrictEqual([
      0,
      "dalbo: run blk-1",
      "dalbo: end blk-1",
    ]);
    const [started] = await rowsOf(fake, "runStarted");
    expect(started).toMatchObject({
      runKind: "command-block",
      atCommit: HEAD,
      worktreeName: "repo",
      targetsTyped:
        'blk-1 -- "echo dalbo: run blk-1" "pnpm dalbo slice add --name one" "dalbo slices" "echo dalbo: end blk-1"',
    });
    const stages = await rowsOf(fake, "runStageReached");
    expect(
      stages.map(({ stageName, stageProgress }) => `${stageName} ${stageProgress}`),
    ).toStrictEqual(
      [1, 2, 3, 4].flatMap((at) => [
        `line-${String(at)} stage-started`,
        `line-${String(at)} stage-passed`,
      ]),
    );
    const rows = await rowsOf(fake, "runEnded");
    expect(rows[0]).toMatchObject({
      runOutcome: "every-stage-passed",
      failedAtStage: null,
    });
    const commands = await rowsOf(fake, "commandRan");
    const lines = commands.filter(({ inRunId }) => inRunId !== null);
    const runs = new Set(lines.map(({ inRunId }) => inRunId));
    const block = commands.find(({ commandName }) => commandName === "cmd");
    expect([lines.map(({ commandName }) => commandName), runs.size, block?.inRunId]).toStrictEqual([
      ["slice add", "slices"],
      1,
      null,
    ]);
  });
});

describe("a block stopped, or refused before it runs", () => {
  it("stops at the first line that fails, as && would, and says where", async () => {
    // Arrange
    const fake = workspace({});

    // Act
    const ran = await cli(
      fake,
      "cmd",
      "blk-2",
      "dalbo slice set slice-404 --state building",
      "echo after",
    );

    // Assert
    expect(ran.code).toBe(2);
    expect(ran.printed).not.toContain("after");
    expect(fake.printedError.at(-1)).toBe(
      "dalbo: blk-2 stopped at line 1, which exited 2: dalbo slice set slice-404 --state building",
    );
    const rows = await rowsOf(fake, "runEnded");
    expect(rows[0]).toMatchObject({
      runOutcome: "failed-at-a-stage",
      failedAtStage: "line-1",
    });
  });

  it("refuses a block with a line it won't run, and runs none of it", async () => {
    // Arrange
    const fake = workspace({});

    // Act
    const ran = await cli(fake, "cmd", "blk-3", "dalbo slice add --name before", "git push");

    // Assert
    expect(ran.code).toBe(2);
    await expect(rowsOf(fake, "sliceAdded")).resolves.toStrictEqual([]);
    await expect(rowsOf(fake, "runStarted")).resolves.toStrictEqual([]);
  });
});

describe("a block's other lines: cd and git's", () => {
  it("changes the folder for the lines after a cd, and stops at one that isn't there, or is a file", async () => {
    // Arrange
    const { fake, asked } = withGit(workspace({}), [out("", 0, "")]);

    // Act
    const there = await cli(fake, "cmd", "blk-4", "cd /repo/packages", "git status");

    // Assert
    expect([there.code, asked]).toStrictEqual([0, ["git status in /repo/packages"]]);

    // Act
    const nowhere = await cli(fake, "cmd", "blk-5", "cd /nowhere");

    // Assert
    expect(nowhere.code).toBe(1);
    expect(fake.printedError).toContain("dalbo: no folder /nowhere");

    // Act
    const aFile = await cli(fake, "cmd", "blk-6", "cd /repo/package.json", "git status");

    // Assert
    expect([aFile.code, asked]).toStrictEqual([1, ["git status in /repo/packages"]]);
    expect(fake.printedError).toContain("dalbo: /repo/package.json isn't a folder");
  });

  it("runs a git line, passes on what it printed, and keeps a row of git's words", async () => {
    // Arrange
    const { fake } = withGit(workspace({}), [out("on main\n", 0, "a note\n"), out("", 1, "")]);

    // Act
    const ran = await cli(fake, "cmd", "blk-6", "git status", "git diff --quiet", "echo after");

    // Assert
    expect(ran.code).toBe(1);
    expect(ran.printed).toContain("on main");
    expect(fake.printedError).toContain("a note");
    const rows = await rowsOf(fake, "commandRan");
    const git = rows.filter(({ commandTyped }) => commandTyped.startsWith("git"));
    expect(
      git.map(({ commandTyped, commandOutcome }) => `${commandTyped} ${commandOutcome}`),
    ).toStrictEqual(["git status done", "git diff --quiet failed"]);
  });
});

describe("a block's line that couldn't run", () => {
  it("keeps a line that couldn't run as the run unable to, then throws it on", async () => {
    // Arrange
    const fake = workspace({});

    // Act, Assert
    await expect(cli(fake, "cmd", "blk-7", "git status")).rejects.toThrow(
      "the fake runs no processes",
    );
    const rows = await rowsOf(fake, "runEnded");
    expect(rows[0]).toMatchObject({
      runOutcome: "unable-to-run",
      failedAtStage: null,
      errorMessage: "Error: the fake runs no processes",
    });
  });
});

describe("where a block's run is kept, and when it can't be", () => {
  it("keeps forty zeros for the commit where git isn't asked", async () => {
    // Arrange
    const fake = workspace({ testStoreDir: "/scratch/store" });

    // Act, Assert
    const told = await cli(fake, "cmd", "blk-8", "echo hi");
    expect(told.code).toBe(0);
    const rows = await rowsOf(fake, "runStarted");
    expect(rows[0]?.atCommit).toBe("0".repeat(40));
  });

  it("is refused with no author, and when its write is", async () => {
    // Arrange
    const none = fakeContext({ files: workspaceFiles("dalbo-mono-repo") });

    // Act, Assert
    const told = await cli(none, "cmd", "blk-9", "echo hi");
    expect(told.code).toBe(2);

    // Arrange
    const failing = workspace({ failing: "sqlite" });

    // Act
    const refused = await cli(failing, "cmd", "blk-10", "echo hi");

    // Assert
    expect(refused.code).toBe(2);
    expect(refused.printed.join("\n")).toContain("STORE_WRITE_FAILED");
  });
});
