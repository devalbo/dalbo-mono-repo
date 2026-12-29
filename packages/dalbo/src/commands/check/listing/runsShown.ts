import { type ShownWords, shownWords } from "dalbo-brands";
import { type Column, tableOf } from "#src/recording/usage/table.ts";
import { endSaid, hashSaid, minuteOf, type RunShownWith } from "./howSaid.ts";
import type { RunsSeen } from "./runsSeen.ts";

/** `dalbo runs`, printed (slice-003a4, Design 12): a line a run, newest first. */

const COLUMNS: readonly Column<RunShownWith>[] = [
  { head: "RUN", cell: ({ listed }) => listed.run, flush: "left" },
  { head: "WHO", cell: ({ listed }) => listed.who, flush: "left" },
  { head: "BEFORE", cell: ({ listed }) => listed.before ?? "-", flush: "left" },
  { head: "COMMIT", cell: ({ listed }) => hashSaid(listed.commit), flush: "left" },
  { head: "BEGAN", cell: ({ listed }) => minuteOf(listed.began), flush: "left" },
  { head: "HOW IT ENDED", cell: endSaid, flush: "left" },
];

/** Said where there are any (Design 12). */
export const unreadableSaid = (unreadable: RunsSeen["unreadable"]): readonly ShownWords[] => {
  if (unreadable === 0) return [];
  return unreadable === 1
    ? [shownWords("1 line of the log can't be read, and is passed over")]
    : [shownWords(`${String(unreadable)} lines of the log can't be read, and are passed over`)];
};

const moreSaid = ({ runs, inAll }: RunsSeen): readonly ShownWords[] =>
  inAll > runs.length ? [shownWords(`the newest ${String(runs.length)} of ${String(inAll)}`)] : [];

export const runsShown = (seen: RunsSeen): ShownWords => {
  const { runs, unreadable } = seen;
  const table = runs.length === 0 ? shownWords("no runs of checks found") : tableOf(COLUMNS, runs);
  return shownWords([table, ...moreSaid(seen), ...unreadableSaid(unreadable)].join("\n"));
};
