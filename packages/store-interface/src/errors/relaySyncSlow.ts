import type { DatabaseStore } from "dalbo-facts";
import type { RelaySyncSlow } from "#src/storeKeeping.contract.ts";

/**
 * What a store syncs with reached but not answering in time, as it opens to be read (slice-022a, A17; devalbo: refused, never read without
 * other authors' facts, "Refuse, with a code"). One that can't be reached isn't this: a store then goes on, syncing the next time it opens.
 */
export class RelaySyncSlowError extends Error implements RelaySyncSlow {
  override readonly name = "RelaySyncSlowError";
  readonly store: DatabaseStore;
  readonly at: RelaySyncSlow["at"];
  readonly waitMs: RelaySyncSlow["waitMs"];

  constructor({ store, at, waitMs }: Pick<RelaySyncSlow, "store" | "at" | "waitMs">) {
    super(`the relay at ${at} didn't answer within ${String(waitMs)} ms`);
    this.store = store;
    this.at = at;
    this.waitMs = waitMs;
  }
}
