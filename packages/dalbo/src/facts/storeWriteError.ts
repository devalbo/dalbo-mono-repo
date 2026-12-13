import { DrizzleQueryError } from "drizzle-orm";

/** Where a fact is missing, or which store refused a write: SQLite, or Evolu. */
export type MissingFrom = "sqlite" | "evolu";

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
   * Which store holds the facts all the same: `evolu`, when SQLite's COMMIT failed after Evolu
   * stored them, so copying them over completes the write; null when neither does (slice-003a1,
   * Design 3).
   */
  readonly heldBy: "evolu" | null;

  constructor(store: MissingFrom, thrown: unknown, heldBy: "evolu" | null = null) {
    super(`${store} didn't take them (${whyOf(thrown)})`, { cause: thrown });
    this.name = "StoreWriteError";
    this.store = store;
    this.heldBy = heldBy;
  }
}
