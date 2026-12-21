import type { Inferred } from "dalbo-brands";
import { type Timestamp, timestampSchema } from "../../../src/facts/kinds/brands.ts";
import {
  timePlacingRuleSchema,
  type WrittenWords,
  writtenWordsSchema,
} from "../migrate.contract.ts";

/**
 * An inbox line's time, placed (slice-012f's plan, Design 1; devalbo: "we should implement that rather than ad hoc
 * figure stuff out"): read whole, or placed by a rule, each pure: `window` (`17:3x`, its first minute),
 * `window-after-line-before`, `day` (a date alone, its first minute), `day-after-line-before`, `about` (`about 03:58`,
 * the time said). A line naming a message with no time is its caller's to keep `unmapped` (answer 67), as is a clock
 * no rule places: `06:xx`, there being no hour window (answer 65, 7).
 */

export type TimePlacingRule = Inferred<typeof timePlacingRuleSchema>;

/** A line's first date, and what follows it of a time, as written. */
export interface WhenWritten {
  readonly date: WrittenWords;
  readonly clock: WrittenWords | null;
  readonly words: WrittenWords;
}

/** A time placed: whole, with no rule, or by one, the words it was placed from. */
export interface Placed {
  readonly at: Timestamp;
  readonly rule: TimePlacingRule | null;
  readonly words: WrittenWords;
}

const WHEN = /\b(?<date>\d{4}-\d\d-\d\d)\b(?: (?<clock>about \d\d:\d\d|\d\d:[\dx][\dx])\b)?/u;
const TEN_MINUTES = 10 * 60 * 1000;

/** The first date in a line, and its time as written; null for none. */
export const whenIn = (line: string): WhenWritten | null => {
  const found = WHEN.exec(line);
  const date = found?.groups?.["date"];
  if (found === null || date === undefined) return null;
  const clock = found.groups?.["clock"];
  return {
    date: writtenWordsSchema.parse(date),
    clock: clock === undefined ? null : writtenWordsSchema.parse(clock),
    words: writtenWordsSchema.parse(found[0]),
  };
};

const at = (date: string, clock: string): Timestamp | null => {
  const time = new Date(`${date}T${clock}:00.000Z`);
  return Number.isNaN(time.getTime()) ? null : timestampSchema.parse(time.toISOString());
};

/** The first minute of a span, or the line before's time where it falls inside it: read after that line. */
const spanned = (
  first: Timestamp,
  span: number,
  before: Timestamp | null,
  rules: readonly [TimePlacingRule, TimePlacingRule],
): Pick<Placed, "at" | "rule"> => {
  const start = new Date(first).getTime();
  if (before !== null) {
    const prior = new Date(before).getTime();
    if (prior > start && prior < start + span) return { at: before, rule: rules[1] };
  }
  return { at: first, rule: rules[0] };
};

/** `when` placed, with the line before's time; null where no rule places it. */
export const placeTime = (when: WhenWritten, before: Timestamp | null): Placed | null => {
  const { date, clock, words } = when;
  if (clock === null) {
    const day = at(date, "00:00");
    return day === null
      ? null
      : { ...spanned(day, 24 * 60 * 60 * 1000, before, ["day", "day-after-line-before"]), words };
  }
  if (clock.startsWith("about ")) {
    const said = at(date, clock.slice("about ".length));
    return said === null ? null : { at: said, rule: "about", words };
  }
  if (clock.endsWith("x")) {
    const first = at(date, `${clock.slice(0, -1)}0`);
    return first === null
      ? null
      : { ...spanned(first, TEN_MINUTES, before, ["window", "window-after-line-before"]), words };
  }
  const whole = at(date, clock);
  return whole === null ? null : { at: whole, rule: null, words };
};
