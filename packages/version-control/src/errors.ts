import type { ShownWords } from "dalbo-brands";
import type { Commit } from "dalbo-facts";
import type { CommitUnknown, VersionControlFailed } from "./versionControl.contract.ts";

/** What version control throws, whichever system it is (slice-066, Design 7). */

/** The system failed, or isn't there: what was asked, how it ended, and its own words. */
export class VersionControlFailedError extends Error implements VersionControlFailed {
  override readonly name = "VersionControlFailedError";

  constructor(said: ShownWords, cause?: Error) {
    super(said, cause === undefined ? {} : { cause });
  }
}

/** A commit that isn't here, as in a clone that hasn't all of it: `COMMIT_UNKNOWN`. */
export class CommitUnknownError extends Error implements CommitUnknown {
  override readonly name = "CommitUnknownError";
  readonly commit: Commit;

  constructor(commit: Commit) {
    super(`no commit ${commit} here`);
    this.commit = commit;
  }
}
