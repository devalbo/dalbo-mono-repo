import { z } from "zod";
import type { Inferred } from "dalbo-brands";
import { type Clock, type DurationMs, durationMsSchema, type MeasureValue } from "dalbo-facts";
import type { FileOps } from "#src/fileOps.ts";
import type { JsonFiles } from "#src/jsonFiles.ts";
import type { PagePath } from "./pagesOfRows.ts";
import type { PagesFound, PagesHold, RenderPorts } from "./pagesWritten.ts";

/** How a render of every page shares the folder's lock: slice-033b's contract, the render's part. */

/** How a render shares the lock: given, never a default (devalbo). */
export const renderSharingSchema = z.strictObject({
  /** Let go once this long has passed since the turn's first page was begun, a page never cut in two. */
  holdAtMost: durationMsSchema,
  /** The wait before it's taken again: longer than a waiting dalbo's 20 ms. */
  pause: durationMsSchema,
});
export type RenderSharing = Inferred<typeof renderSharingSchema>;
/** What dalbo runs with. */
export const SHARED_LOCK = renderSharingSchema.parse({ holdAtMost: 200, pause: 30 });

/**
 * Asked first under each hold, before a journal is replayed, at each turn and as the staging begins: it looks and judges as an open does, a rebuild stopped
 * partway first. It throws when an open would be refused now, and what asked lets that through.
 */
export type StillCurrent = () => Promise<void>;

/** What a render that lets go is given: the lock to take as often as it needs, and the time. */
export interface SharedRenderPorts extends RenderPorts {
  /** The pages' lock and then the store's, had together and let go together (slice-033c, Design 13a). */
  readonly locking: <R>(body: (holding: PagesHold) => Promise<R>) => Promise<R>;
  readonly clock: Clock;
  /** Null when the caller holds the lock already, as `facts import` does: every page in one go, no pause. */
  readonly sharing: RenderSharing | null;
  readonly stillCurrent: StillCurrent;
}

/** What a turn has seen, as it has to choose. */
export interface TurnSeen {
  readonly logsChanged: boolean;
  /** Pages still to write, in this folder and in all. */
  readonly leftInFolder: MeasureValue;
  readonly left: MeasureValue;
  /** Since this turn's first page was begun; null before it. */
  readonly writingFor: DurationMs | null;
  /** Turns in a row, up to the one before this, that wrote no page: with 2, and the logs changed again, `make them held`. */
  readonly emptyTurns: MeasureValue;
}
export const turnNextSchema = z.enum([
  "write a page",
  "let go",
  "make them again",
  "make them held",
  "done",
]);
export type TurnNext = Inferred<typeof turnNextSchema>;
/** Pure: what a render does next, apart from the doing. */
export type NextOfTurn = (seen: TurnSeen, sharing: RenderSharing | null) => TurnNext;

/** `JsonStore.everyPage`, over the ports: it takes the lock and lets go of it itself, by `sharing`. */
export type EveryPageShared = (
  ports: SharedRenderPorts,
  files: JsonFiles,
  check: boolean,
) => Promise<PagesFound>;

/** Pages done with, by whoever has the pages' lock. */
export interface Settled {
  readonly holding: PagesHold;
  readonly written: readonly PagePath[];
  readonly refused: readonly PagePath[];
}
/** The names of `written`, those written or found right already, taken out of the stale list, and `refused` put in, the list read again. Under the lock. */
export type StaleSettled = (ops: FileOps, files: JsonFiles, settled: Settled) => Promise<void>;
