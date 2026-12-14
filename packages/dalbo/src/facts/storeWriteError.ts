import { DrizzleQueryError } from "drizzle-orm";

/** Where a fact is missing, or which store refused a write: SQLite, Evolu, or the JSON store. */
export type MissingFrom = "sqlite" | "evolu" | "json";

/**
 * Why something failed, in its own words: an error's message, or what was thrown. Drizzle's error
 * is the query it ran, so it's SQLite's reason under it that's given.
 */
export const whyOf = (thrown: unknown): string => {
  const reason: unknown = thrown instanceof DrizzleQueryError ? thrown.cause : thrown;
  return reason instanceof Error ? reason.message : String(reason);
};

/**
 * A write one of the stores under `DevParityStore` didn't take: which, and why, so the refusal can
 * say what to do (cl-rv1's validation of slice-002a2, 2026-12-11).
 */
export class StoreWriteError extends Error {
  readonly store: MissingFrom;
  /**
   * The stores that hold the facts all the same, so copying them over completes the write; none
   * when the write was undone everywhere (slice-003a1, Design 3; slice-003a3, chosen 1). Refused by
   * `sqlite`, its COMMIT failed after the others stored them. Refused by another, the JSON store's
   * undo failed too, so it may hold them.
   */
  readonly heldBy: readonly MissingFrom[];

  constructor(store: MissingFrom, thrown: unknown, heldBy: readonly MissingFrom[] = []) {
    super(`${store} didn't take them (${whyOf(thrown)})`, { cause: thrown });
    this.name = "StoreWriteError";
    this.store = store;
    this.heldBy = heldBy;
  }
}
