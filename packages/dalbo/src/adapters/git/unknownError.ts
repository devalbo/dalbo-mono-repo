import { type CommitUnknown, whyNot } from "dalbo-version-control";

/** A commit that isn't here ends a command of dalbo's so, printed by this name (slice-057o). */
export class CommitUnknownError extends Error {
  override readonly name = "CommitUnknownError";
  readonly commit: CommitUnknown["commit"];

  constructor(came: CommitUnknown) {
    super(whyNot(came));
    this.commit = came.commit;
  }
}
