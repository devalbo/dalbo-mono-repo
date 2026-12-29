import { readFileSync } from "node:fs";
import { shownWords } from "dalbo-brands";
import { type FolderPath, type Places } from "#src/node/places.ts";
import { formatIn, runningIn } from "#src/node/rows.ts";
import {
  type CheckRun,
  type Moment,
  RECORD_FORMAT,
  sharedViewSchema,
  type Suite,
} from "#src/sharedRecord.contract.ts";
import { onCopy, readAt } from "./asItWas.ts";
import type { ResetEnded, StillRunning } from "./reset.contract.ts";
import { type SeenRunning, seenRunning } from "./running.ts";

/** What stops a reset, whatever is wrong with the record (slice-031h6, Designs 2 to 4). */

export type Stopped = Extract<ResetEnded, { readonly is: "refused" | "needs-newer" }>;

interface Known {
  readonly runs: readonly CheckRun[];
  readonly suites: readonly Suite[];
}

const knownIn = (record: FolderPath): Known | null => {
  const running = readAt(record, runningIn);
  if (running === null) return null;
  const suites = running.flatMap((each) => each.suites.map(({ suite }) => suite));
  return { runs: running.map(({ run }) => run), suites };
};
const NOBODY_KNOWN: Known = { runs: [], suites: [] };
/** Those the view of the record names, for a record that can't be read. */
const knownInView = ({ view }: Places): Known => {
  try {
    return sharedViewSchema.parse(JSON.parse(readFileSync(view, "utf8")));
  } catch {
    return NOBODY_KNOWN;
  }
};

/** Whose it is and what, or it's said by its process alone. */
const namedBy =
  ({ runs, suites }: Known) =>
  ({ id, ...each }: SeenRunning): StillRunning => {
    const suite = suites.find((one) => one.id === id);
    const run = runs.find((one) => one.id === (suite?.run ?? id));
    if (run === undefined) return { ...each, who: null, what: null };
    const its = suite === undefined ? "" : `: ${suite.package}, ${suite.tests}`;
    const what = shownWords(`${run.who ?? "somebody"}'s ${run.command}${its}`);
    return { ...each, who: run.who, what };
  };

/** Anybody running, or a record that a newer dalbo has closed to this one; null where nothing stops it. It awaits nothing. */
const stoppedAt = (record: FolderPath, places: Places, now: Moment): Stopped | null => {
  const seen = seenRunning(places, now);
  if (seen.length > 0) {
    const named = seen.map(namedBy(knownIn(record) ?? knownInView(places)));
    return { is: "refused", running: named };
  }
  const format = readAt(record, formatIn);
  return format !== null && format.oldestAllowed > RECORD_FORMAT
    ? { is: "needs-newer", format: format.oldestAllowed }
    : null;
};

/** Before the record is touched: it's read in a copy. */
export const stoppedBefore = (places: Places, now: Moment): Stopped | null =>
  onCopy(places, places.folder, (record) => stoppedAt(record, places, now));

/** Once this process has the record's lock: it's read where it is, by SQLite, since a copy made now would let that lock go. */
export const stoppedUnderLock = (places: Places, now: Moment): Stopped | null =>
  stoppedAt(places.record, places, now);
