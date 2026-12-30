import { commandLine, lineBreak, message } from "@optique/core/message";
import { CopyStoppedError, problemIn } from "dalbo-store-interface";
import { suggested } from "#src/catalog/said.ts";
import type { Refused } from "#src/commands/result.ts";
import type { Facts } from "#src/adapters/folderPorts.ts";
import { withWriting } from "#src/commands/signed/writingOf.ts";
import type { SignedAs } from "#src/commands/storeAccess.ts";
import { outcomeSaid } from "#src/recording/trouble/faultWords.ts";
import { type CopiedAs, saidForAll } from "./saidForAll.ts";
import { writingOfCopy } from "./stopped.ts";

/** What `facts copy` is refused with where it stopped partway (slice-033d2, Design 2). */

/** It says which store, which it had filled, and that running it again goes on from there. */
const failedPartway = (
  stopped: CopyStoppedError,
  { me, asMe }: SignedAs,
  failedWhere: Facts["failedWhere"],
): Refused => {
  const { refused } = stopped;
  const writing = writingOfCopy(stopped);
  return {
    success: false,
    error: {
      code: "STORE_WRITE_FAILED",
      message: message`${stopped.message}${lineBreak()}${outcomeSaid(writing)}: put that right, then run it again, and it goes on from there: ${commandLine(suggested("facts copy", [], asMe))}`,
      fault: {
        stores: [refused.store],
        problem: problemIn(refused),
        where: failedWhere(refused.store)(refused, me),
        writing,
      },
    },
  };
};

export const isStopped = <T>(thrown: T): thrown is T & CopyStoppedError =>
  thrown instanceof CopyStoppedError;

/** What a copy that stopped is refused with, and which stores had theirs. */
export const stoppedRefusal = (
  stopped: CopyStoppedError,
  as: CopiedAs,
  failedWhere: Facts["failedWhere"],
): Refused => {
  const said = saidForAll(stopped, as);
  if (said === null || said.success || said.error.fault === undefined)
    return failedPartway(stopped, as, failedWhere);
  return withWriting(said.error, writingOfCopy(stopped));
};
