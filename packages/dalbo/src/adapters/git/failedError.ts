import type { ShownWords } from "dalbo-brands";

/** Version control failed, or isn't there: what ends a command of dalbo's, printed by this name and in the system's own words (slice-057o). */
export class VersionControlFailedError extends Error {
  override readonly name = "VersionControlFailedError";

  constructor(said: ShownWords) {
    super(said);
  }
}
