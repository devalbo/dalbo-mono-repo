import type { Clock } from "dalbo-facts";
import {
  type CopyStoppedError,
  LineUnreadableError,
  StoreUnreadableError,
} from "dalbo-store-interface";
import type { CommandResult } from "#src/commands/result.ts";
import { evoluRefusal } from "#src/commands/signed/evoluRefusal.ts";
import { logUnreadable } from "#src/commands/store/refusals.ts";
import type { SignedAs } from "#src/commands/storeAccess.ts";

/** A copy stopped by what every command is refused for, in that refusal's words (slice-033d2, Design 2). */

/** As whom, and by which clock. */
export type CopiedAs = SignedAs & Pick<Clock, "now">;

/** What's said for every command, where that's what stopped it: a log gone bad since it was read, or a store that had its rows and can't be read as it closes. */
export const saidForAll = (
  { refused: { cause }, had }: CopyStoppedError,
  { asMe, now }: CopiedAs,
): CommandResult<never> | null => {
  if (cause instanceof LineUnreadableError) return logUnreadable(cause, asMe);
  return had === "kept" && cause instanceof StoreUnreadableError ? evoluRefusal(cause, now) : null;
};
