import { shownWords } from "dalbo-brands";
import { branchNameSchema, type Commit, type FilePath } from "dalbo-facts";
import type { AsksCommits, CommitsOnBranch, CommitsRead } from "./commitMessages.contract.ts";

/** The commits commit-messages reads (slice-023g, Design 3), asked of version control (slice-066a). */

const MAIN = branchNameSchema.parse("main");

const unreadable = (why: Parameters<typeof shownWords>[0]): CommitsRead => ({
  kind: "unreadable",
  why: shownWords(why),
});
/** Two commits, the second the head: what's read is what it has and the first hasn't. */
interface Between {
  readonly from: Commit;
  readonly head: Commit;
}
const saidBetween = async (
  asks: AsksCommits,
  root: FilePath,
  { from, head }: Between,
): Promise<CommitsRead> => {
  const commits = await asks.said(root, from, head);
  return commits.is === "failed"
    ? unreadable(commits.said)
    : { kind: "read", commits: commits.answer };
};

/** On `main` itself: those the shared `main` hasn't, or none where there's no such branch. */
const sinceShared = async (
  asks: AsksCommits,
  root: FilePath,
  head: Commit,
): Promise<CommitsRead> => {
  const shared = await asks.sharedHeadOf(root, MAIN);
  if (shared.is === "failed") return unreadable(shared.said);
  return shared.answer === null
    ? { kind: "read", commits: [] }
    : saidBetween(asks, root, { from: shared.answer, head });
};

const sinceMain = async (asks: AsksCommits, root: FilePath): Promise<CommitsRead> => {
  const head = await asks.at(root);
  if (head.is === "failed") return unreadable(head.said);
  const main = await asks.headOf(root, MAIN);
  if (main.is === "failed") return unreadable(main.said);
  if (main.answer === null) return unreadable("there's no branch main here to compare with");
  return head.answer === main.answer
    ? sinceShared(asks, root, head.answer)
    : saidBetween(asks, root, { from: main.answer, head: head.answer });
};

export const commitsOnBranch: CommitsOnBranch = async (asks, root) => {
  const isWhole = await asks.isWhole(root);
  if (isWhole.is === "failed") return unreadable(isWhole.said);
  return isWhole.answer
    ? sinceMain(asks, root)
    : unreadable("this clone hasn't its whole history: git fetch --unshallow");
};
