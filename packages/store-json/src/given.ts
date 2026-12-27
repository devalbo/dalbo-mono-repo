import type { ShownWords } from "dalbo-brands";
import type { OldRow, Rewrite, LockTiming, LockWait } from "dalbo-facts";
import type { JsonPorts } from "./jsonStore.ts";

/** The JSON store's part of slice-033 and 033a's contracts: what it's given. */

/** `openJsonStore`'s ports: it takes the folder's lock itself, so it's given the wait. */
export interface JsonPortsGiven extends JsonPorts {
  readonly lockWait: LockWait;
}

export interface JsonPortsTimed extends Omit<JsonPortsGiven, "clock"> {
  readonly timing: LockTiming;
}

/** Its old rows' rewrite, given by `facts migrate`, who runs it bound in already (slice-031b). */
export interface OldRowsRewriter {
  /** Why a row can't be read, as this dalbo's or an older one's; null when it can. */
  readonly whyNot: (row: OldRow) => ShownWords | null;
  readonly rewrite: (rows: readonly OldRow[]) => Promise<Rewrite>;
}
