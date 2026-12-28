import { type ShownWords, shownWords } from "dalbo-brands";
import type { HeldStore } from "./storeWhere.ts";

/** Why something failed, in its own words: an error's message, or what was thrown. */
export const whyOf = (thrown: unknown): ShownWords =>
  shownWords(thrown instanceof Error ? thrown.message : String(thrown));

/**
 * A write one of the stores under `DevParityStore` didn't take: which, and why, so the refusal can
 * say what to do (cl-rv1's validation of slice-002a2, 2026-12-11).
 */
export class StoreWriteError extends Error {
  readonly store: HeldStore;
  /**
   * The stores that hold the facts all the same, so copying them over completes the write; none
   * when the write was undone everywhere (slice-003a1, Design 3; slice-003a3, chosen 1). Refused by
   * `sqlite`, its COMMIT failed after the others stored them. Refused by another, the JSON store's
   * undo failed too, so it may hold them.
   */
  readonly heldBy: readonly HeldStore[];

  constructor(store: HeldStore, thrown: unknown, heldBy: readonly HeldStore[] = []) {
    super(`${store} didn't take them (${whyOf(thrown)})`, { cause: thrown });
    this.name = "StoreWriteError";
    this.store = store;
    this.heldBy = heldBy;
  }
}
