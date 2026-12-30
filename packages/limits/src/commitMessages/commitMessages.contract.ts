import type { ShownWords } from "dalbo-brands";
import type { FilePath } from "dalbo-facts";
import type { History, Said, WorkingFolder } from "dalbo-version-control";
import type { CheckReport } from "#src/report.ts";

/**
 * slice-023g: every commit's message on a branch is its subject alone. By cl-albo1, 2026-12-24, after bfg-mono-repo's
 * `commit-messages`. In `packages/limits/src/commitMessages/`.
 */

/** What it asks of version control, and no more (slice-066a). */
export type AsksCommits = Pick<History, "isWhole" | "headOf" | "sharedHeadOf" | "said"> &
  Pick<WorkingFolder, "at">;
/** What came of looking. */
export type CommitsRead =
  | { readonly kind: "read"; readonly commits: readonly Said[] }
  | { readonly kind: "unreadable"; readonly why: ShownWords };

/**
 * The commits `HEAD` has and `refs/heads/main` hasn't, merges among them; where `HEAD` is `main`'s own commit, those `origin/main`
 * hasn't, and none with no `origin/main`. Refused where version control can't say: no `main`, or a clone that hasn't its history.
 */
export type CommitsOnBranch = (asks: AsksCommits, root: FilePath) => Promise<CommitsRead>;

/**
 * Passes when every message is one line. Refused: a message with any other line that isn't blank, a trailer or a `#` line
 * among them, naming the commit, its subject, and what follows it; and an empty message. None to check passes, and says so.
 */
export type MessagesJudged = (commits: readonly Said[]) => CheckReport;
/** Exits: 0 passed; 1 a message refused; 2 when git couldn't say. */
