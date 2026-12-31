import { type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import type { HeldStore } from "./storeWhere.ts";

/** What was thrown, as the error it is; anything else, which JavaScript lets be thrown, as an error in its own words, with it as its cause. */
export const thrownSchema = z.preprocess(
  (thrown) => (thrown instanceof Error ? thrown : new Error(String(thrown), { cause: thrown })),
  z.instanceof(Error),
);

const whySchema = thrownSchema.transform(({ message }): ShownWords => shownWords(message));
/** Why something failed, in its own words: an error's message, or what was thrown. */
export const whyOf = whySchema.parse.bind(whySchema);

/**
 * A write one of the stores under `DevParityStore` didn't take: which, and why, so the refusal can
 * say what to do (cl-rv1's validation of slice-002a2, 2026-12-11).
 */
export class StoreWriteError extends Error {
  readonly store: HeldStore;
  declare readonly cause: Error;
  /**
   * The stores that hold the facts all the same, so copying them over completes the write; none
   * when the write was undone everywhere (slice-003a1, Design 3; slice-003a3, chosen 1). Refused by
   * `sqlite`, its COMMIT failed after the others stored them. Refused by another, the JSON store's
   * undo failed too, so it may hold them.
   */
  readonly heldBy: readonly HeldStore[];

  constructor(store: HeldStore, thrown: Error, heldBy: readonly HeldStore[]) {
    super(`${store} didn't take them (${thrown.message})`, { cause: thrown });
    this.name = "StoreWriteError";
    this.store = store;
    this.heldBy = heldBy;
  }
}
