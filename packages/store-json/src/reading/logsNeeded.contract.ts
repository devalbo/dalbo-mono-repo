import type { Inferred } from "dalbo-brands";
import type { FactTypeName } from "dalbo-facts";
import { z } from "zod";
import type { LoggedRow, ReadAll } from "#src/jsonRead.ts";

/**
 * A read of the JSON store reads only the logs that may hold the kinds it's for. By cl-albo1, 2026-12-29. In `packages/store-json/src/reading/`. Nothing outside
 * the package sees any of it.
 */

/** The folders of logs under `store/`. **Each kind's rows are all in one of them,** so a kind is found by reading that one whole. */
export const logFolderSchema = z.enum(["slices", "agents", "runs", "candidates", "days"]);
export type LogFolder = Inferred<typeof logFolderSchema>;

/** A kind, and whether its rows are a slice's: by its schema having `sliceId`, or a row's own. */
export interface KindPlaced {
  readonly type: FactTypeName;
  readonly ofASlice: boolean;
}
/** The one place that says it: `logOf`, which places a row as it's written, and every read ask this, so the two can't come apart. */
export type FolderOf = (kind: KindPlaced) => LogFolder;

/**
 * How the store's logs are read. A log whose text hasn't changed since either last read it isn't checked again by the other. **Either way, a row in a folder that isn't its
 * kind's is a line that can't be read:** `LineUnreadableError`, naming the log it belongs in and saying to move it there.
 */
export interface LogsRead {
  /**
   * Every log, for a write, for `addedSince`, for the pages, and for `everyRow`. A log in no folder of these is read too, so a row there is found.
   */
  readonly whole: ReadAll;
  /** The rows of these kinds, from their folders alone, with the lock or without: a line that can't be read in any other refuses nothing. In a folder it reads, each line is checked, of whatever kind. */
  readonly holding: (kinds: readonly KindPlaced[]) => Promise<readonly LoggedRow[]>;
}
