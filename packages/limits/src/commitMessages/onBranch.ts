import { shownWords } from "dalbo-brands";
import { branchNameSchema, type Commit, type FilePath } from "dalbo-facts";
import { type Said, VersionControlFailedError } from "dalbo-version-control";
import type { AsksCommits, CommitsOnBranch, CommitsRead } from "./commitMessages.contract.ts";

/** The commits commit-messages reads (slice-023g, Design 3), asked of version control (slice-066a). */

const MAIN = branchNameSchema.parse("main");

const unreadable = (why: Parameters<typeof shownWords>[0]): CommitsRead => ({
  kind: "unreadable",
  why: shownWords(why),
});
const read = (commits: readonly Said[]): CommitsRead => ({ kind: "read", commits });

/** On `main` itself: those the shared `main` hasn't, or none where there's no such branch. */
const sinceShared = async (
  asks: AsksCommits,
  root: FilePath,
  head: Commit,
): Promise<CommitsRead> => {
  const shared = await asks.sharedHeadOf(root, MAIN);
  if (shared === null) return read([]);
  const commits = await asks.said(root, shared, head);
  return read(commits);
};

const looked = async (asks: AsksCommits, root: FilePath): Promise<CommitsRead> => {
  const isWhole = await asks.isWhole(root);
  if (!isWhole) return unreadable("this clone hasn't its whole history: git fetch --unshallow");
  const head = await asks.at(root);
  const main = await asks.headOf(root, MAIN);
  if (main === null) return unreadable("there's no branch main here to compare with");
  if (head === main) return sinceShared(asks, root, head);
  const commits = await asks.said(root, main, head);
  return read(commits);
};

export const commitsOnBranch: CommitsOnBranch = async (asks, root) => {
  try {
    return await looked(asks, root);
  } catch (error) {
    if (error instanceof VersionControlFailedError) return unreadable(error.message);
    throw error;
  }
};
