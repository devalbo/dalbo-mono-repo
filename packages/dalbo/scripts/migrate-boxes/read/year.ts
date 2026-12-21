import { type Timestamp, timestampSchema } from "../../../src/facts/kinds/brands.ts";

/**
 * The year a header was written in, which it doesn't say (the contract's answer 12): the year of the inbox line that
 * read it, else of the earliest dated line in its writer's box's inbox. And a header's time in it. Pure.
 */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** The year of the line that read it, else the box's earliest; null with neither, and the header can't be timed. */
export const yearOf = (
  readIn: Timestamp | null,
  earliestInBox: Timestamp | null,
): number | null => {
  const from = readIn ?? earliestInBox;
  return from === null ? null : new Date(from).getUTCFullYear();
};

/** `Dec 21 17:33:30` in `year`, UTC; null for a month or a day there isn't. */
export const headerTime = (written: string, year: number): Timestamp | null => {
  const [month = "", day = "", clock = ""] = written.split(" ");
  const index = MONTHS.indexOf(month);
  const at = new Date(
    `${String(year)}-${String(index + 1).padStart(2, "0")}-${day.padStart(2, "0")}T${clock}.000Z`,
  );
  const real = index >= 0 && !Number.isNaN(at.getTime()) && at.getUTCDate() === Number(day);
  return real ? timestampSchema.parse(at.toISOString()) : null;
};
