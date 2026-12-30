import { commandLine, lineBreak, message } from "@optique/core/message";
import { problemIn } from "dalbo-store-interface";
import { suggested } from "#src/catalog/said.ts";
import type { Refused } from "#src/commands/result.ts";
import type { Facts } from "#src/adapters/folderPorts.ts";
import { withWriting } from "#src/commands/signed/writingOf.ts";
import { logUnreadable } from "#src/commands/store/refusals.ts";
import type { SignedAs } from "#src/commands/storeAccess.ts";
import { outcomeSaid } from "#src/recording/trouble/faultWords.ts";
import { CopyStoppedError } from "./stopped.ts";

/** What `facts copy` is refused with where it stopped partway (slice-033d2, Design 2). */

/** It says which store, which it had filled, and that running it again goes on from there. */
const failedPartway = (
  { message: stopped, refused, writing }: CopyStoppedError,
  { me, asMe }: SignedAs,
  failedWhere: Facts["failedWhere"],
): Refused => ({
  success: false,
  error: {
    code: "STORE_WRITE_FAILED",
    message: message`${stopped}${lineBreak()}${outcomeSaid(writing)}: put that right, then run it again, and it goes on from there: ${commandLine(suggested("facts copy", [], asMe))}`,
    fault: {
      stores: [refused.store],
      problem: problemIn(refused),
      where: failedWhere(refused.store)(refused, me),
      writing,
    },
  },
});

export const isStopped = <T>(thrown: T): thrown is T & CopyStoppedError =>
  thrown instanceof CopyStoppedError;

/** What a copy that stopped is refused with, a log gone bad since it was read as for every command. */
export const stoppedRefusal = (
  stopped: CopyStoppedError,
  as: SignedAs,
  failedWhere: Facts["failedWhere"],
): Refused => {
  const { goneBad, writing } = stopped;
  return goneBad === null
    ? failedPartway(stopped, as, failedWhere)
    : withWriting(logUnreadable(goneBad, as.asMe).error, writing);
};
