import type { DatabaseStore } from "dalbo-facts";
import type { StoreNeverStill } from "#src/storeKeeping.contract.ts";

/** A copy that would have been of no one moment, refused (slice-062b, Design 8): one kept anyway couldn't always be opened. */
export class StoreNeverStillError extends Error implements Omit<StoreNeverStill, "name"> {
  override readonly name = "StoreNeverStillError";
  readonly store: DatabaseStore;
  readonly of: StoreNeverStill["of"];
  readonly waitMs: StoreNeverStill["waitMs"];

  constructor({ store, of, waitMs }: Pick<StoreNeverStill, "store" | "of" | "waitMs">) {
    const whose = of === null ? "everybody's" : `${of}'s`;
    super(
      `${whose} database in the ${store} store was being written each time it was copied, for ${String(waitMs)} ms`,
    );
    this.store = store;
    this.of = of;
    this.waitMs = waitMs;
  }
}
