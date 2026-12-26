import { shownWords } from "dalbo-brands";
import {
  type BranchName,
  branchNameSchema,
  type Commit,
  commitSchema,
  type FilePath,
  filePathSchema,
} from "dalbo-facts";
import { addedFrom } from "./added.ts";
import { headOf, outputOf, type Runner } from "./runner.ts";
import type { BranchHas, StartLooks, Worktree } from "./startLooks.contract.ts";

/** What `slice start --in` asks of git before it makes anything (slice-044, Design 6). Reads alone. */

/** One worktree's lines of `worktree list --porcelain -z`, each a word and what follows it. */
const worktreeOf = (record: ReturnType<typeof shownWords>, main: boolean): Worktree => {
  const said = new Map(
    record.split("\0").map((line) => {
      const [word = "", ...rest] = line.split(" ");
      return [word, rest.join(" ")];
    }),
  );
  const [head, branch, locked] = [said.get("HEAD"), said.get("branch"), said.get("locked")];
  return {
    folder: filePathSchema.parse(said.get("worktree")),
    head: head === undefined ? null : commitSchema.parse(head),
    branch:
      branch === undefined ? null : branchNameSchema.parse(branch.replace(/^refs\/heads\//u, "")),
    mark: locked === undefined ? null : shownWords(locked),
    main,
  };
};

/** Whether a branch is there: git ends 1 where it isn't, and any other failure is thrown, never taken for no. */
const branchThere =
  ({ run }: Runner) =>
  async (cwd: FilePath, branch: BranchName) => {
    const { args, result } = await run(cwd, null, [
      "show-ref",
      "--verify",
      "--quiet",
      headOf(branch),
    ]);
    if (result.code !== 1) outputOf(args, result);
    return result.code === 0;
  };

export const startLooks = (runner: Runner): StartLooks => {
  const { git } = runner;
  const isThere = branchThere(runner);
  const firstParents: (
    ...asked: Parameters<StartLooks["onLine"]>
  ) => Promise<readonly Commit[]> = async (cwd, branch) =>
    (await git(cwd, "rev-list", "--first-parent", headOf(branch)))
      .split("\n")
      .map((commit) => commitSchema.parse(commit));
  return {
    worktrees: async (cwd) => {
      const listed = await git(cwd, "worktree", "list", "--porcelain", "-z");
      return listed
        .split("\0\0")
        .filter((record) => record !== "")
        .map((record, at) => worktreeOf(shownWords(record), at === 0));
    },
    onLine: async (cwd, onto, commit) => (await firstParents(cwd, onto, commit)).includes(commit),
    changed: async (folder) => {
      const listed = await git(folder, "status", "--porcelain", "-z", "--untracked-files=all");
      return listed
        .split("\0")
        .filter((line) => line !== "")
        .map((line) => filePathSchema.parse(line.replace(/^.{1,2} /u, "")));
    },
    branchHas: async (cwd, branch, onto): Promise<BranchHas> => {
      if (!(await isThere(cwd, branch))) return { is: "not-there" };
      const [line, own] = await Promise.all([
        git(cwd, "rev-list", "--first-parent", headOf(onto)),
        git(cwd, "rev-list", "--first-parent", headOf(branch)),
      ]);
      const onLine = new Set(line.split("\n"));
      const commits = own.split("\n");
      const at = commits.findIndex((commit) => onLine.has(commit));
      const [from, head] = [commits[at], commits[0]];
      if (from === undefined || head === undefined || at > 1) return { is: "more" };
      if (at === 0) return { is: "nothing", from: commitSchema.parse(from) };
      const diff = ["diff-tree", "-r", "-z", "--no-abbrev", "--no-commit-id"];
      const others = await git(cwd, ...diff, "--name-only", "--diff-filter=a", from, head);
      if (others !== "") return { is: "more" };
      const files = addedFrom(await git(cwd, ...diff, "--diff-filter=A", from, head));
      return { is: "one-commit", from: commitSchema.parse(from), files };
    },
  };
};
