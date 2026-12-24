import { defaultBranded, type Inferred, type ShownWords } from "dalbo-brands";
import { z } from "zod";

/**
 * slice-023g: every commit's message on a branch is its subject alone. By cl-albo1, 2026-12-24, after bfg-mono-repo's
 * `commit-messages`. In `packages/limits/src/commitMessages/`.
 */

/** A commit's id, in full. Its own here: `packages/limits` uses `dalbo-brands` alone, so not `dalbo-facts`' `Commit`. */
export const checkedCommitSchema = defaultBranded(
  "CheckedCommit",
  z.string().regex(/^[0-9a-f]{40}$/u),
).schema();
/** A commit's message as git keeps it, whole. */
export const commitMessageSchema = defaultBranded("CommitMessage", z.string()).schema();
export const branchCommitSchema = z.strictObject({
  commit: checkedCommitSchema,
  message: commitMessageSchema,
});
export type BranchCommit = Inferred<typeof branchCommitSchema>;

/**
 * The commits `HEAD` has and `refs/heads/main` hasn't, merges among them; where `HEAD` is `main`'s own commit, those `origin/main`
 * hasn't, and none with no `origin/main`. Refused where git can't say: no `main`, or a clone that hasn't its history.
 */
export type CommitsOnBranch = () =>
  | { readonly kind: "read"; readonly commits: readonly BranchCommit[] }
  | { readonly kind: "unreadable"; readonly why: ShownWords };

/**
 * Passes when every message is one line. Refused: a message with any other line that isn't blank, a trailer or a `#` line
 * among them, naming the commit, its subject, and what follows it; and an empty message. None to check passes, and says so.
 */
export type MessagesJudged = (commits: readonly BranchCommit[]) => {
  readonly passed: boolean;
  readonly lines: readonly ShownWords[];
};
/** Exits: 0 passed; 1 a message refused; 2 when git couldn't say. */
