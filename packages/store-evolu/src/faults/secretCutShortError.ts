import type { FilePath } from "dalbo-facts";

/**
 * A secret left empty, or cut short, by an older dalbo stopped as it made it. It's never written over: a database may be locked by
 * the secret that's gone. A report says it by this name (slice-033d2, Design 8).
 */
export class SecretCutShortError extends Error {
  constructor(file: FilePath) {
    super(
      `${file} holds no whole secret: an older dalbo was stopped as it made it, and it can't be made again, since a database may be locked by it`,
    );
    this.name = "SecretCutShortError";
  }
}
