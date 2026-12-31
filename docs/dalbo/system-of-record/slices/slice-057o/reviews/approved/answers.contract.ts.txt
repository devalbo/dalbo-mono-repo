import type { ShownWords } from "dalbo-brands";
import type { Commit } from "dalbo-facts";

/**
 * slice-057o: what version control couldn't answer is given back, and never thrown (devalbo, 2026-12-31T03:26:17.503Z: "1 - no", to leaving the six throws for a slice of their own). By cl-albo1,
 * 2026-12-31. In `packages/version-control/src/`, in place of `VersionControlFailedError` and `CommitUnknownError`, which go, and of their two interfaces in `versionControl.contract.ts`.
 *
 * **Every question is answered by one of these,** and `answers.needs.patch` beside this has each. Three aren't, as none fails today: `Depths.atByFiles`, which is null where it can't tell;
 * `Branches.startSlice`, whose steps say themselves where they stopped; and `StartsProgram`, which rejects where the program can't be started, and git's package makes that a `Failed`.
 *
 * What can't happen is still thrown, as an answer that no schema takes.
 */

/** It failed, or isn't there. `said` has what was asked, how it ended and the system's own words, letter for letter what the error's message has today. */
export interface Failed {
  readonly is: "failed";
  readonly said: ShownWords;
}
/** The commit asked about isn't here, as in a clone that hasn't all of it. */
export interface CommitUnknown {
  readonly is: "commit-unknown";
  readonly commit: Commit;
}

export interface Answered<Value> {
  readonly is: "answered";
  readonly answer: Value;
}
/** What came of a question. **None is an answer, and a failure never is:** `answer` null or empty says there's none, as each question's own words have it. */
export type Answer<Value> = Answered<Value> | Failed;
/** The same, of the two that are asked about a commit's files: `textsAt` and `filesAt`. */
export type AnswerAt<Value> = Answer<Value> | CommitUnknown;

/** What an answer has in it; `never` for what isn't one. */
type ValueIn<Came> = Extract<Came, Answered<unknown>>["answer"];

/**
 * A part as dalbo's own commands have it, until they're brought to answers too: each question gives its value alone. In `packages/dalbo/src/adapters/git/`, where dalbo puts version control
 * together with git, and nowhere else: a failure there ends the command as it does today, by the one throw there is for it. That throw takes the place of `committedFiles.ts`'s, so dalbo's
 * count stays as it is. What gives no `Answer` is left as it is.
 */
export type ValuesOf<Part> = {
  readonly [Question in keyof Part]: Part[Question] extends (
    ...asked: infer Asked
  ) => Promise<infer Came>
    ? [Extract<Came, Answered<unknown>>] extends [never]
      ? Part[Question]
      : (...asked: Asked) => Promise<ValueIn<Came>>
    : Part[Question];
};
