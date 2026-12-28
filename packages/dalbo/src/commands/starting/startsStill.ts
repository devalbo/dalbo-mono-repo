import { lineBreak, message, value } from "@optique/core/message";
import type { BranchName, FilePath, SliceId } from "dalbo-facts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import type { Signing } from "#src/commands/signing.ts";
import {
  type HeldRows,
  type HeldStart,
  sameStart,
  startedAlready,
  type StartGiven,
} from "#src/commands/sliceStartChecks.ts";
import { startable } from "#src/commands/sliceStarting.ts";
import type { SliceFacts } from "#src/commands/sliceView.ts";

/**
 * A start decided again once it has the store (slice-033c, Design 2), by the rows alone: what git and the files said was asked before it.
 * Another start of the slice that got in meanwhile is refused, and so is one whose branch to start on isn't what it was.
 */

/** What the start had found, with no lock: the held start it finishes, or none. */
interface Had extends Pick<Signing, "asMe"> {
  readonly slice: SliceId;
  readonly had: HeldStart | null;
}

/** The slice can be started still, and by no other start since. */
export const notStartedSince = (
  facts: SliceFacts,
  { slice, asMe, had }: Had,
): CommandResult<HeldStart | null> => {
  const can = startable(facts, slice, asMe);
  if (can.success && can.data !== null && had === null)
    return startedAlready(can.data, message`it was started while this start ran`);
  return can;
};

/** What a start would record, and what it's decided by. */
interface Starting extends Had, Pick<Signing, "me"> {
  readonly root: FilePath;
  readonly given: StartGiven;
  /** The branch it starts on, by the rows there are now. */
  readonly onto: CommandResult<BranchName>;
}

/** What's remade of the held start, where there's one to finish; or why it isn't written. */
export const startsStill = (
  facts: SliceFacts,
  { me, root, given, onto, ...had }: Starting,
): CommandResult<HeldRows | null> => {
  const can = notStartedSince(facts, had);
  if (!can.success) return can;
  if (!onto.success) return onto;
  if (onto.data !== given.onto) {
    return failed(
      "ONTO_INVALID",
      message`${value(had.slice)} starts on ${value(onto.data)} now, and it was ${value(given.onto)} as this start began${lineBreak()}run it again`,
    );
  }
  return can.data === null
    ? succeeded(null)
    : sameStart(root, { facts, held: can.data, me }, given);
};
