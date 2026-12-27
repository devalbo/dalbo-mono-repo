import type { StoreFolder } from "dalbo-facts";
import { type Helper, startedIn } from "dalbo-facts/shared-test";

/** A second process holding the folder's lock until it's released or killed. */
export const lockHolder = (folder: StoreFolder): Promise<Helper> =>
  startedIn(import.meta.dirname, "holdLock.ts", [folder]);
