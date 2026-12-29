import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type BranchName,
  branchNameSchema,
  type Commit,
  commitSchema,
  type FilePath,
  filePathSchema,
} from "dalbo-facts";
import type { BranchHas, StartLooks, Worktree } from "dalbo-version-control";
import { headCommit } from "#src/history/commitAt.ts";
import { asCommitted, headOf, type Runner } from "#src/runner.ts";
import { addedFrom } from "./added.ts";

/** What `slice start --in` asks of git before it makes anything (slice-044, Design 6). Reads alone. */

/** One worktree's lines of `worktree list --porcelain -z`, each a word and what follows it. */
const worktreeOf = (record: ShownWords, main: boolean): Worktree => {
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

const worktreesIn =
  ({ git }: Runner): StartLooks["worktrees"] =>
  async (cwd) => {
    const listed = await git(cwd, "worktree", "list", "--porcelain", "-z");
    return listed
      .split("\0\0")
      .filter((record) => record !== "")
      .map((record, at) => worktreeOf(shownWords(record), at === 0));
  };

/** A branch's own line, by first parents, its head first. */
const lineOf = async (
  { git }: Runner,
  cwd: FilePath,
  branch: BranchName,
): Promise<readonly Commit[]> => {
  const line = await git(cwd, "rev-list", "--first-parent", headOf(branch));
  return line.split("\n").map((commit) => commitSchema.parse(commit));
};

/** A submodule that moved is more than files added, whatever the repo's `.gitmodules` says to ignore. */
const DIFF = ["diff-tree", "-r", "-z", "--no-abbrev", "--no-commit-id", "--ignore-submodules=none"];
/** A branch's one commit: the files it added, or `more` where it did anything else. */
const oneCommit = async (
  { git }: Runner,
  cwd: FilePath,
  [from, head]: readonly [Commit, Commit],
): Promise<BranchHas> => {
  const others = await git(cwd, ...DIFF, "--name-only", "--diff-filter=a", from, head);
  if (others !== "") return { is: "more" };
  const added = await git(cwd, ...DIFF, "--diff-filter=A", from, head);
  return { is: "one-commit", from, files: addedFrom(added) };
};

const branchHas =
  (runner: Runner): StartLooks["branchHas"] =>
  async (cwd, branch, onto) => {
    const there = await headCommit(runner, cwd, branch);
    if (there === null) return { is: "not-there" };
    const [line, own] = await Promise.all([lineOf(runner, cwd, onto), lineOf(runner, cwd, branch)]);
    const onLine = new Set(line);
    const [head, before] = own;
    if (head !== undefined && onLine.has(head)) return { is: "nothing", from: head };
    if (head === undefined || before === undefined || !onLine.has(before)) return { is: "more" };
    return oneCommit(runner, cwd, [before, head]);
  };

export const startLooks = (runner: Runner): StartLooks => ({
  worktrees: worktreesIn(runner),
  branchHas: branchHas(asCommitted(runner)),
});
