import { lineBreak, type Message, message, text } from "@optique/core/message";
import { type CommandResult, failed } from "#src/commands/result.ts";
import type { BranchName } from "dalbo-facts";
import { RECORDS } from "./checkpoint.contract.ts";
import type {
  ChangedFile,
  CheckpointPath,
  CheckpointState,
  SystemWords,
} from "dalbo-version-control";

/** What each of `records checkpoint`'s refusals says (slice-033b; its contract's table). */

/** The names a refusal gives before it only counts the rest. */
const NAMED = 10;

/** A name on one line: each control character, U+2028 and U+2029 as `\\u` and its four hex digits. */
const onOneLine = (name: ChangedFile | CheckpointPath) =>
  name.replaceAll(
    /[\p{Cc}\u2028\u2029]/gu,
    (letter) => String.raw`\u${Number(letter.codePointAt(0)).toString(16).padStart(4, "0")}`,
  );

/** The first ten names, and how many more there are. */
export const namesSaid = (names: readonly (ChangedFile | CheckpointPath)[]): Message => {
  const said = names.slice(0, NAMED).map((name) => onOneLine(name));
  const more = names.length - said.length;
  return message`${text(said.join(", "))}${text(more > 0 ? ` and ${String(more)} more` : "")}`;
};

const RESET = text("git reset");

const notOnRecords = (branch: BranchName | null): CommandResult<never> =>
  failed(
    "NOT_ON_RECORDS",
    message`a checkpoint is made on ${text(RECORDS)}, and ${text(branch === null ? "no branch is checked out" : `${branch} is checked out`)} there${lineBreak()}switch to it, then run this again`,
  );

/** The first of a state's troubles, in the contract's order; null when a checkpoint may go on. */
export const stateRefused = ({
  branch,
  merging,
  staged,
}: CheckpointState): CommandResult<never> | null => {
  if (branch !== RECORDS) return notOnRecords(branch);
  if (merging) {
    return failed(
      "CHECKPOINT_MERGING",
      message`a merge is under way on records: finish it (git commit), or leave it (git merge --abort), then run this again`,
    );
  }
  return staged.length === 0
    ? null
    : failed(
        "CHECKPOINT_STAGED",
        message`already staged, by hand or by a checkpoint that stopped: ${namesSaid(staged)}. Commit them, or take them out: ${RESET}`,
      );
};

export const notChanged = (paths: readonly CheckpointPath[]): CommandResult<never> =>
  failed(
    "PATH_NOT_CHANGED",
    message`no change to commit at: ${namesSaid(paths)}${lineBreak()}each is named from the top of the records' repo, and one git ignores, or the store never commits, has none`,
  );

export const nothingToCommit = (): CommandResult<never> =>
  failed("CHECKPOINT_NOTHING", message`nothing to commit: all of it is as the last commit has it`);

export const changedMeanwhile = (): CommandResult<never> =>
  failed(
    "CHECKPOINT_CHANGED",
    message`something else was staged as this ran, so nothing is committed and all of it is still staged: git status shows it, git reset takes it out`,
  );

/** Another git at work; with what this staged and couldn't take out, when there's any. */
export const gitBusy = (stillStaged: readonly ChangedFile[]): CommandResult<never> => {
  const left =
    stillStaged.length === 0
      ? message``
      : message` Still staged: ${namesSaid(stillStaged)}. Take them out: ${RESET}`;
  return failed(
    "GIT_BUSY",
    message`another git is using the records: run this again once it's done.${left}`,
  );
};

export const commitRefused = (words: SystemWords): CommandResult<never> => {
  const lines = words.split("\n").flatMap((line) => [lineBreak(), text(line)]);
  return failed("COMMIT_REFUSED", [
    ...message`git refused the commit, and nothing is staged:`,
    ...lines,
  ]);
};
