import type { Commit } from "dalbo-facts";
import type { CommitUnknown } from "./versionControl.contract.ts";

/** A commit that isn't here, as in a clone that hasn't all of it: `COMMIT_UNKNOWN`. */
export class CommitUnknownError extends Error implements CommitUnknown {
  override readonly name = "CommitUnknownError";
  readonly commit: Commit;

  constructor(commit: Commit) {
    super(`no commit ${commit} here`);
    this.commit = commit;
  }
}
