import { describe, expect, it } from "vitest";
import type { z } from "zod";
import type { ProcessOutput, Processes, ToolArg, ToolInput } from "../../../src/adapters/ports.ts";
import { filePathSchema } from "dalbo-facts";
import {
  type ChangedFile,
  type changedFileSchema,
  checkpointPathSchema,
  checkpointSubjectSchema,
  stagedTreeSchema,
} from "../../../src/commits/checkpoint.contract.ts";
import { gitCheckpoints } from "../../../src/commits/checkpoint.ts";
import { noProcesses, out } from "../../helpers/git/scriptedGit.ts";

/** slice-033b, case 25: each git command a checkpoint runs, over scripted answers, each exit it can give. */

const TOP = filePathSchema.parse("/records");
const TREE = "a".repeat(40);
const COMMIT = "b".repeat(40);
const STATUS =
  "--no-optional-locks status --porcelain=v2 --branch -z --no-renames --untracked-files=all";
const ADD = "--literal-pathspecs add --pathspec-from-file=- --pathspec-file-nul";
const MERGE = "rev-parse --quiet --verify MERGE_HEAD";
const COMMITS = "commit --quiet --message=records: a line";
const BUSY = out("", 128, "fatal: Unable to create '/records/.git/index.lock': File exists.");
const changed = (...names: readonly z.input<typeof changedFileSchema>[]) =>
  out(["# branch.head records", ...names.map((name) => `? ${name}`), ""].join("\0"));

const lineOf = (args: readonly ToolArg[]) => args.join(" ");

/** git answering each command from its list, in order, the last again; and all it was asked. */
const git = (script: Readonly<Record<PropertyKey, ProcessOutput | readonly ProcessOutput[]>>) => {
  const asked: ReturnType<typeof lineOf>[] = [];
  const inputs: (ToolInput | null)[] = [];
  const processes: Processes = {
    ...noProcesses(),
    run: (tool, args, cwd, input) => {
      const line = lineOf(args);
      const times = asked.filter((each) => each === line).length;
      asked.push(line);
      inputs.push(input ?? null);
      expect([tool, cwd]).toEqual(["git", TOP]);
      const answers = [script[line] ?? []].flat();
      const answer = answers[times] ?? answers.at(-1);
      return answer === undefined
        ? Promise.reject(new Error(`unscripted: git ${line}`))
        : Promise.resolve(answer);
    },
  };
  return { checkpoints: gitCheckpoints(processes), asked, inputs };
};

const paths = (...names: readonly z.input<typeof checkpointPathSchema>[]) =>
  names.map((name) => checkpointPathSchema.parse(name));
const SUBJECT = checkpointSubjectSchema.parse("records: a line");
const tree = stagedTreeSchema.parse(TREE);
const all = () => true;
const butOne = (name: ChangedFile) => name !== "docs/not.md";

describe("the records' state", () => {
  it.each([
    [0, true],
    [1, false],
  ])("has a merge under way by MERGE_HEAD's exit %i: %s", async (code, merging) => {
    // Arrange
    const { checkpoints } = git({ [STATUS]: changed("a.md"), [MERGE]: out("", code) });

    // Act, Assert
    expect(await checkpoints.state(TOP)).toEqual({ branch: "records", merging, staged: [] });
  });

  it("throws git's own words for any other exit", async () => {
    // Arrange
    const { checkpoints } = git({ [STATUS]: changed(), [MERGE]: out("", 128, "fatal: no repo\n") });

    // Act, Assert
    await expect(checkpoints.state(TOP)).rejects.toThrow(
      "git rev-parse failed (exit 128): fatal: no repo",
    );

    // Arrange
    const none = git({ [STATUS]: out("", 128, "fatal: no repo") });

    // Act, Assert
    await expect(none.checkpoints.state(TOP)).rejects.toThrow("git status failed (exit 128)");
  });

  it("gives the paths that have changed", async () => {
    // Arrange
    const { checkpoints } = git({ [STATUS]: changed("docs/a.md", "b.md") });

    // Act, Assert
    expect(await checkpoints.changed(TOP, paths("docs", "c.md"))).toEqual(["docs"]);
  });
});

describe("a staging", () => {
  it("adds the exact names, a NUL after each, odd ones as they are, and gives the tree and the count", async () => {
    // Arrange
    const odd = ["docs/a\nb.md", "docs/:x y.md", "docs/a\u2028b.md"];
    const { checkpoints, asked, inputs } = git({
      [STATUS]: changed(...odd, "docs/not.md", "e.md"),
      [ADD]: out(""),
      "write-tree": out(`${TREE}\n`),
    });

    // Act, Assert
    expect(await checkpoints.stage(TOP, paths("docs"), butOne)).toEqual({
      is: "staged",
      tree: TREE,
      files: 3,
    });
    expect(asked).toEqual([STATUS, ADD, "write-tree"]);
    expect(new Set(inputs[1]?.split("\0"))).toEqual(new Set([...odd, ""]));
  });

  it("is nothing, and runs no add, with nothing picked though another file changed", async () => {
    // Arrange
    const { checkpoints, asked } = git({ [STATUS]: changed("e.md") });

    // Act, Assert
    expect(await checkpoints.stage(TOP, paths("docs"), all)).toEqual({ is: "nothing" });
    expect(asked).toEqual([STATUS]);
  });
});

describe("a staging git can't do", () => {
  it("is busy at the add, with nothing staged to take out", async () => {
    // Arrange
    const { checkpoints, asked } = git({ [STATUS]: changed("e.md"), [ADD]: BUSY });

    // Act, Assert
    expect(await checkpoints.stage(TOP, paths("e.md"), all)).toEqual({
      is: "busy",
      stillStaged: false,
    });
    expect(asked).not.toContain("reset --quiet");
  });

  it.each([
    [out(""), false],
    [BUSY, true],
  ])("is busy at the tree: what's staged taken out, tried once", async (reset, stillStaged) => {
    // Arrange
    const { checkpoints, asked } = git({
      [STATUS]: changed("e.md"),
      [ADD]: out(""),
      "write-tree": BUSY,
      "reset --quiet": reset,
    });

    // Act, Assert
    expect(await checkpoints.stage(TOP, paths("e.md"), all)).toEqual({ is: "busy", stillStaged });
    expect(asked.filter((line) => line === "reset --quiet")).toHaveLength(1);
  });

  it("throws git's words for an add that fails otherwise", async () => {
    // Arrange
    const { checkpoints } = git({
      [STATUS]: changed("e.md"),
      [ADD]: out("", 128, "fatal: pathspec 'e.md' did not match any files"),
    });

    // Act, Assert
    await expect(checkpoints.stage(TOP, paths("e.md"), all)).rejects.toThrow(
      "git add failed (exit 128): fatal: pathspec",
    );
  });
});

describe("a commit of what was staged", () => {
  const done = { "write-tree": out(`${TREE}\n`), "rev-parse HEAD": out(`${COMMIT}\n`) };

  it("is made with no path, and gives its hash", async () => {
    // Arrange
    const { checkpoints, asked } = git({ ...done, [COMMITS]: out("") });

    // Act, Assert
    expect(await checkpoints.commit(TOP, SUBJECT, tree)).toEqual({
      is: "committed",
      commit: COMMIT,
    });
    expect(asked).toEqual(["write-tree", COMMITS, "rev-parse HEAD"]);
  });

  it("isn't made when what's staged is another tree", async () => {
    // Arrange
    const { checkpoints, asked } = git({ "write-tree": out(`${"c".repeat(40)}\n`) });

    // Act, Assert
    expect(await checkpoints.commit(TOP, SUBJECT, tree)).toEqual({ is: "changed" });
    expect(asked).toEqual(["write-tree"]);
  });

  it.each([
    ["the tree", { "write-tree": BUSY }],
    ["the commit", { ...done, [COMMITS]: BUSY }],
  ])("is busy at %s", async (_at, script) => {
    // Act, Assert
    expect(await git(script).checkpoints.commit(TOP, SUBJECT, tree)).toEqual({ is: "busy" });
  });

  it.each([
    [out("said on stdout\n", 1, "one\ntwo\n"), "one\ntwo"],
    [out("said on stdout\n", 1), "said on stdout"],
  ])("is refused in git's words, stdout's with none on stderr", async (refused, words) => {
    // Arrange
    const { checkpoints } = git({ ...done, [COMMITS]: refused });

    // Act, Assert
    expect(await checkpoints.commit(TOP, SUBJECT, tree)).toEqual({ is: "refused", words });
  });
});

describe("what's staged, taken out", () => {
  it("is unstaged, or busy; any other exit thrown", async () => {
    // Arrange
    const reset = "reset --quiet";

    // Act, Assert
    expect(await git({ [reset]: out("") }).checkpoints.unstage(TOP)).toBe("unstaged");
    expect(await git({ [reset]: BUSY }).checkpoints.unstage(TOP)).toBe("busy");
    await expect(git({ [reset]: out("", 1, "no") }).checkpoints.unstage(TOP)).rejects.toThrow(
      "git reset failed",
    );
  });
});
