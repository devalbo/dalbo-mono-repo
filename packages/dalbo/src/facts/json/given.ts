import type { OldRow, Rewrite } from "../basics/oldRows.ts";
import type { StillCurrent } from "./pages/sharing.ts";
import type { LockTiming } from "../basics/lockTiming.ts";
import type { LockWait } from "../lockWait.ts";
import type { JsonPorts } from "./jsonStore.ts";

/** The JSON store's part of slice-033 and 033a's contracts: what it's given. */

/** `openJsonStore`'s ports: it takes the folder's lock itself, so it's given the wait. */
export interface JsonPortsGiven extends JsonPorts {
  readonly lockWait: LockWait;
}

export interface JsonPortsTimed extends Omit<JsonPortsGiven, "clock"> {
  readonly timing: LockTiming;
}

/** What `openJsonStore` is given, so its `everyPage` has `stillCurrent`; `sharing` it knows: null when opened under a hold. */
export interface JsonPortsShared extends JsonPortsTimed {
  readonly stillCurrent: StillCurrent;
}

/** Its old rows' rewrite, given by `facts migrate`, who runs it bound in already (slice-031b). */
export interface OldRowsRewriter {
  /** Why a row can't be read, as this dalbo's or an older one's; null when it can. */
  readonly whyNot: (row: OldRow) => string | null;
  readonly rewrite: (rows: readonly OldRow[]) => Promise<Rewrite>;
}
