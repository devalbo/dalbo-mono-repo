import { counted, defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import type { durationMsSchema } from "dalbo-facts";
import { z } from "zod";

/** What each thing timed came to, under its label: `DALBO_TIMINGS`' lines (slice-002a1, Design 1). */

/** What was timed: `sqlite write`, `evolu list slice`, `git rev-parse`. */
const timingLabelSchema = defaultBranded("TimingLabel", z.string().min(1)).schema();
export type TimingLabel = Inferred<typeof timingLabelSchema>;

/** A label as it's put together, before it's read. */
export type LabelGiven = z.input<typeof timingLabelSchema>;

export const label = (raw: LabelGiven): TimingLabel => timingLabelSchema.parse(raw);

/** Milliseconds as a clock reads them, and as they're added up. */
export type Ms = z.input<typeof durationMsSchema>;

const timesSchema = counted("how many times a thing was timed", z.int().nonnegative());

/** What one label came to. */
interface Total {
  readonly count: Inferred<typeof timesSchema>;
  readonly ms: Ms;
}

/** A clock in milliseconds, finer than the wall clock: `performance.now` in Node. */
export type Clock = () => Ms;

export type Totals = Map<TimingLabel, Total>;

/** `ms` more under `what`, counted. */
export const added = (totals: Totals, what: TimingLabel, ms: Ms): void => {
  const before = totals.get(what) ?? { count: timesSchema.parse(0), ms: 0 };
  totals.set(what, { count: timesSchema.parse(before.count + 1), ms: before.ms + ms });
};

/** Each label's count and total, in the order first timed, and how long the whole took. */
export const summary = (totals: ReadonlyMap<TimingLabel, Total>, whole: Ms): ShownWords =>
  shownWords(
    [
      `dalbo: timings, in ms, ${whole.toFixed(1)} in all:`,
      ...[...totals].map(
        ([what, { count, ms }]) => `  ${what}${count > 1 ? ` ×${count}` : ""}  ${ms.toFixed(1)}`,
      ),
    ].join("\n"),
  );
