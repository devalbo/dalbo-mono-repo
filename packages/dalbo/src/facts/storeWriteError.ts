/** Where a fact is missing, or which store refused a write: SQLite, or Evolu. */
export type MissingFrom = "sqlite" | "evolu";

/** Why something failed, in its own words: an error's message, or what was thrown. */
export const whyOf = (thrown: unknown): string =>
  thrown instanceof Error ? thrown.message : String(thrown);

/**
 * A write one of the stores under `DevParityStore` didn't take: which, and why, so the refusal can
 * say what to do (cl-rv1's validation of slice-002a2, 2026-12-11).
 */
export class StoreWriteError extends Error {
  readonly store: MissingFrom;

  constructor(store: MissingFrom, thrown: unknown) {
    super(`${store} didn't take them (${whyOf(thrown)})`);
    this.name = "StoreWriteError";
    this.store = store;
  }
}
