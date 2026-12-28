import { type ShownWords, shownWords } from "dalbo-brands";
import type { Timestamp } from "dalbo-facts";
import { type Column, tableOf } from "#src/recording/usage/table.ts";
import { endSaid } from "./howSaid.ts";
import type { RunSeen } from "./runsIn.ts";
import type { RunsSeen } from "./runsRead.ts";

/** `dalbo runs`, printed (slice-003a4, Design 12): a line a run, newest first. */

/** A moment as a list has it: its month, day and minute, by UTC. */
export const minuteOf = (at: Timestamp): ShownWords =>
  shownWords(at.slice("2026-".length, "2026-12-28T02:14".length).replace("T", " "));

const HASH_SHOWN = 8;

const COLUMNS: readonly Column<RunSeen>[] = [
  { head: "RUN", cell: ({ listed }) => listed.run, flush: "left" },
  { head: "WHO", cell: ({ listed }) => listed.who, flush: "left" },
  { head: "BEFORE", cell: ({ listed }) => listed.before ?? "-", flush: "left" },
  { head: "COMMIT", cell: ({ listed }) => listed.commit.slice(0, HASH_SHOWN), flush: "left" },
  { head: "BEGAN", cell: ({ began }) => minuteOf(began.at), flush: "left" },
  { head: "HOW IT ENDED", cell: endSaid, flush: "left" },
];

/** Said where there are any (Design 12). */
export const unreadableSaid = (unreadable: RunsSeen["unreadable"]): readonly ShownWords[] =>
  unreadable === 0
    ? []
    : [
        shownWords(
          `lines of the log that can't be read, and are passed over: ${String(unreadable)}`,
        ),
      ];

const moreSaid = ({ runs, inAll }: RunsSeen): readonly ShownWords[] =>
  inAll > runs.length ? [shownWords(`the newest ${String(runs.length)} of ${String(inAll)}`)] : [];

export const runsShown = (seen: RunsSeen): ShownWords => {
  const { runs, unreadable } = seen;
  const table = runs.length === 0 ? shownWords("no runs of checks found") : tableOf(COLUMNS, runs);
  return shownWords([table, ...moreSaid(seen), ...unreadableSaid(unreadable)].join("\n"));
};
