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
