import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { type Ran, ranSchema, type TryFault } from "#tests/stress/judging/judged.contract.ts";
import { fault, wrongWith } from "#tests/stress/judging/judged.ts";

/**
 * How long a try's commands had the store between them, and whether its pages are right after (slice-033c, Designs 13 and 15). The
 * pages' own lock is counted apart, by a name of its own: nobody waits for the store meanwhile (cl-rp1/703#7).
 */

/** What a command is run with to say its holds, each by its steps too, on stderr, once it's done. */
export const TIMED = { DALBO_TIMINGS: "holds" };
/** Its timings, from their first line to the end of the lines under it. */
const TIMINGS = /^dalbo: timings, in ms, .*(?:\n {2}.*)*\n?/mu;
/** A lock's holds, however many, in ms: the folder's, which is had around SQLite's where there's one; else SQLite's. */
const FOLDER_HELD = /^ {2}folder lock held.* (?<ms>[\d.]+)$/mu;
const SQLITE_HELD = /^ {2}sqlite lock held.* (?<ms>[\d.]+)$/mu;

const heldSchema = counted("ms a lock was held", z.number().nonnegative());
type HeldMs = Inferred<typeof heldSchema>;

/** A command's holds of the store, in all, and the command as if it hadn't been timed, since a word on stderr is a fault. */
export interface TimedRun {
  readonly ran: Ran;
  /** Null where it said no timings, as one killed. */
  readonly heldMs: HeldMs | null;
}
export const untimed = (ran: Ran): TimedRun => {
  const [timings] = TIMINGS.exec(ran.stderr) ?? [];
  if (timings === undefined) return { ran, heldMs: null };
  const held = FOLDER_HELD.exec(timings) ?? SQLITE_HELD.exec(timings);
  const { ms = 0 } = held?.groups ?? {};
  return {
    ran: ranSchema.parse({ ...ran, stderr: ran.stderr.replace(timings, "") }),
    heldMs: heldSchema.parse(Number(ms)),
  };
};

/** Ten one after another have to fit in the 10 s each waits, with some to spare. */
const MOST_MS = heldSchema.parse(8000);
export const judgeHolds = (runs: readonly TimedRun[]): readonly TryFault[] => {
  const held = runs.flatMap(({ heldMs }) => (heldMs === null ? [] : [heldMs]));
  if (held.length < runs.length)
    return [fault("nothing-looked-at", "a command that said no timings", null)];
  const all = held.reduce((sum, ms) => sum + ms, 0);
  return all < MOST_MS
    ? []
    : [fault("held-too-long", `${Math.round(all)} ms in all, and ${MOST_MS} is the most`, null)];
};

/** What `usage --locks` printed, the pages' lines left out: the store's locks alone. */
export const storesLocks = (usage: Ran): Ran =>
  ranSchema.parse({
    ...usage,
    stdout: usage.stdout
      .split("\n")
      .filter((line) => !/ pages +\d/u.test(line))
      .join("\n"),
  });

/** Every page as the rows make it, by `pages render --check`, which exits 1 naming one that isn't. */
export const judgePages = (checked: Ran): readonly TryFault[] => {
  const wrong = wrongWith(checked);
  return wrong === null ? [] : [fault("pages-differ", `${wrong.what}: ${checked.stdout}`, null)];
};
