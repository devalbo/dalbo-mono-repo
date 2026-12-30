import type { ShownWords } from "dalbo-brands";
import type { VersionControlFailed } from "./versionControl.contract.ts";

/** The system failed, or isn't there: what was asked, how it ended, and its own words. */
export class VersionControlFailedError extends Error implements VersionControlFailed {
  override readonly name = "VersionControlFailedError";

  constructor(said: ShownWords, cause?: Error) {
    super(said, cause === undefined ? {} : { cause });
  }
}
