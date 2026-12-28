import { type ShownWords, shownWords } from "dalbo-brands";
import type { Clock } from "dalbo-facts";
import { evoluWhere } from "./faultWhere.ts";
import { setAside } from "./setAside.ts";
import { problemIn } from "dalbo-store-interface";
import { commandLine, lineBreak, type Message, message, value } from "@optique/core/message";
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

const LEFT_AS_IT_IS =
  "put that right, and run this again. Leave the folder and all that's in it: every author's secret is there, and can't be made again";

/** What it is, then what to do about it: another thing for each, and a secret is never said to be moved (slice-033d2, Design 7). */
const adviceFor = (
  { folder, failed: what }: EvoluUnreadableError,
  why: ShownWords,
  now: Clock["now"],
): Message => {
  switch (what.is) {
    case "database": {
      const filled = suggested("facts copy", [["author", what.author]]);
      const aside = shownWords(`${setAside(what.files, now())}, then ${filled}`);
      return message`${what.author}'s Evolu database can't be read: ${why}${lineBreak()}run this again; if it says so again: ${commandLine(aside)}${lineBreak()}with no other store, put it back from the newest backup`;
    }
    case "secret":
      return message`${value(what.file)}, the secret ${what.author === null ? "every author's" : `${what.author}'s`} Evolu database is locked by, can't be read: ${why}${lineBreak()}never move or remove it: what's locked by it can't be opened by another. Put right who may read it, or bring that one file back from a backup`;
    case "folder":
      return message`${value(folder)} can't be listed: ${why}${lineBreak()}${LEFT_AS_IT_IS}`;
    case "making":
      return message`${what.author}'s Evolu database couldn't be made in ${value(folder)}: ${why}${lineBreak()}nothing was written: ${LEFT_AS_IT_IS}`;
  }
};

/** What of Evolu's can't be opened, read or made (slice-033d, Design 3), and what's wrong in dalbo's own words. */
const evoluUnreadable = (error: EvoluUnreadableError, now: Clock["now"]): CommandResult<never> => {
  const problem = problemIn(error);
  return faulted("STORE_UNREADABLE", adviceFor(error, problemSaid(problem), now), {
    stores: ["evolu"],
    problem,
    where: evoluWhere(error),
    writing: null,
  });
};

/** What Evolu's store threw, refused; null for anything else. `now` is read only for a file to set aside. */
export const evoluRefusal = (thrown: Error, now: Clock["now"]): CommandResult<never> | null => {
  if (thrown instanceof RelaySlow) return relaySlowRefusal(thrown);
  return thrown instanceof EvoluUnreadableError ? evoluUnreadable(thrown, now) : null;
};
