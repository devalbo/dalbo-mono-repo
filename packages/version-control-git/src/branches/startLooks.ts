import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type BranchName,
  branchNameSchema,
  type Commit,
  commitSchema,
  type FilePath,
  filePathSchema,
} from "dalbo-facts";
import type { Answer, BranchHas, StartLooks, Worktree } from "dalbo-version-control";
import { answered, onward, readAs } from "#src/answering.ts";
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
    return readAs(listed, (said) =>
      said
        .split("\0\0")
        .filter((record) => record !== "")
        .map((record, at) => worktreeOf(shownWords(record), at === 0)),
    );
  };

/** A branch's own line, by first parents, its head first. */
const lineOf = async (
  { git }: Runner,
  cwd: FilePath,
  branch: BranchName,
): Promise<Answer<readonly Commit[]>> => {
  const line = await git(cwd, "rev-list", "--first-parent", headOf(branch));
  return readAs(line, (said) => said.split("\n").map((commit) => commitSchema.parse(commit)));
};

/** A submodule that moved is more than files added, whatever the repo's `.gitmodules` says to ignore. */
const DIFF = ["diff-tree", "-r", "-z", "--no-abbrev", "--no-commit-id", "--ignore-submodules=none"];
/** A branch's one commit: the files it added, or `more` where it did anything else. */
const oneCommit = async (
  { git }: Runner,
  cwd: FilePath,
  [from, head]: readonly [Commit, Commit],
): Promise<Answer<BranchHas>> => {
  const others = await git(cwd, ...DIFF, "--name-only", "--diff-filter=a", from, head);
  if (others.is === "failed") return others;
  if (others.answer !== "") return answered({ is: "more" });
  const added = await git(cwd, ...DIFF, "--diff-filter=A", from, head);
  return readAs(onward(added, addedFrom), (files): BranchHas => ({
    is: "one-commit",
    from,
    files,
  }));
};

/** A branch with one commit of its own, and between which two that is; or what else it has, told by the two lines alone. */
type Began = Exclude<BranchHas, { readonly is: "one-commit" }> | OneCommit;
interface OneCommit {
  readonly is: "began";
  readonly between: readonly [Commit, Commit];
}
const beganOn = (onLine: ReadonlySet<Commit>, [head, before]: readonly Commit[]): Began => {
  if (head !== undefined && onLine.has(head)) return { is: "nothing", from: head };
  if (head === undefined || before === undefined || !onLine.has(before)) return { is: "more" };
  return { is: "began", between: [before, head] };
};

const branchHas =
  (runner: Runner): StartLooks["branchHas"] =>
  async (cwd, branch, onto) => {
    const there = await headCommit(runner, cwd, branch);
    if (there.is === "failed") return there;
    if (there.answer === null) return answered({ is: "not-there" });
    const [line, own] = await Promise.all([lineOf(runner, cwd, onto), lineOf(runner, cwd, branch)]);
    if (line.is === "failed") return line;
    if (own.is === "failed") return own;
    const its = beganOn(new Set(line.answer), own.answer);
    return its.is === "began" ? oneCommit(runner, cwd, its.between) : answered(its);
  };

export const startLooks = (runner: Runner): StartLooks => ({
  worktrees: worktreesIn(runner),
  branchHas: branchHas(asCommitted(runner)),
});
