import { problemIn } from "dalbo-store-interface";
import { commandLine, lineBreak, message, value } from "@optique/core/message";
import { EvoluUnreadableError, RelaySlow } from "dalbo-store-evolu";
import { suggested } from "#src/catalog/said.ts";
import { type CommandResult, failed, faulted } from "#src/commands/result.ts";
import { problemSaid } from "#src/recording/trouble/problems.ts";

/** What Evolu's store alone is refused for, said the same for every command: its relay silent, and a database that can't be read. */

/**
 * An Evolu store's relay reached but silent past the wait as it opened to be read: refused, as its
 * facts may lack other authors' (slice-022a, A17; devalbo: "Refuse, with a code").
 */
const relaySlowRefusal = (error: RelaySlow): CommandResult<never> =>
  failed(
    "RELAY_SLOW",
    message`the relay at ${value(error.relay)} didn't answer within ${value(`${String(error.waitMs)} ms`)}, so other authors' facts may be missing${lineBreak()}nothing was written: run this again`,
  );

/**
 * An author's Evolu database that can't be opened or read (slice-033d, Design 3): which file, and what's wrong in dalbo's own
 * words. It's read again first: another command may only have been using it.
 */
const evoluUnreadable = (error: EvoluUnreadableError): CommandResult<never> => {
  const problem = problemIn(error);
  return faulted(
    "STORE_UNREADABLE",
    message`${value(error.file)} can't be read: ${problemSaid(problem)}${lineBreak()}run this again; if it says so again, move that file aside and fill it from the other stores: ${commandLine(suggested("facts copy"))}${lineBreak()}with no other store, put it back from the newest backup`,
    { stores: ["evolu"], problem },
  );
};

/** What Evolu's store threw, refused; null for anything else. */
export const evoluRefusal = (thrown: Error): CommandResult<never> | null => {
  if (thrown instanceof RelaySlow) return relaySlowRefusal(thrown);
  return thrown instanceof EvoluUnreadableError ? evoluUnreadable(thrown) : null;
};
