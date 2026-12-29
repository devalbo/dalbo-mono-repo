import { type CheckExit, checkExitSchema, type ShownWords } from "dalbo-brands";
import { type FolderPath, placesIn } from "#src/node/places.ts";
import type { Wait } from "#src/sharedDalboFolder.contract.ts";
import { momentSchema } from "#src/sharedRecord.contract.ts";
import { recordReset } from "./reset.ts";
import { resetLines } from "./said.ts";

/** `pnpm workers:reset`, all but its process (slice-031h6, Design 8). */

/** For one in the middle of a change. */
export const BUSY_AFTER_MS: Wait = 30_000;
/** For another reset, which may wait that long twice. */
const TURN_AFTER_MS: Wait = 70_000;

export interface Answered {
  readonly lines: readonly ShownWords[];
  readonly exit: CheckExit;
}

/** It exits 0 where the record was put right, by this one or another, and 1 where it wasn't. */
export const resetUnder = async (home: FolderPath, busyAfter: Wait): Promise<Answered> => {
  const ended = await recordReset({
    places: placesIn(home),
    now: () => momentSchema.parse(new Date().toISOString()),
    busyAfter,
    turnAfter: TURN_AFTER_MS,
  });
  const isRight = ended.is === "put-right" || ended.is === "another-did";
  return { lines: resetLines(ended), exit: checkExitSchema.parse(isRight ? 0 : 1) };
};
