import { JSONL_FS } from "dalbo-facts";
import { problemIn } from "dalbo-store-interface";

/** A write that the computer didn't let the JSON store make (slice-062d): which store it was, in the computer's words, and its error under it. */
export class JsonRefusedError extends Error {
  readonly store = JSONL_FS;

  constructor(cause: Error) {
    super(cause.message, { cause });
    this.name = "JsonRefusedError";
  }
}

/** What stopped a write, as the store's own where it was the computer that refused it; anything else as it is. */
export const asRefused = <T>(thrown: T): T | JsonRefusedError =>
  thrown instanceof Error && problemIn(thrown).is === "file"
    ? new JsonRefusedError(thrown)
    : thrown;

/** The same, for a step's own `catch`. */
export const refusedWith = (error: Error): Promise<never> => Promise.reject(asRefused(error));
