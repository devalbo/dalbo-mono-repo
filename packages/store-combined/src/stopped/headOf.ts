import type { Note } from "dalbo-store-interface";

/** What a note says of its write, whatever came of it. */
export const headOf = ({
  format,
  name,
  command,
  by,
  at,
  process,
  dalbo,
  rows,
  into,
}: Note): Omit<Note, "is" | "lacking"> => ({
  format,
  name,
  command,
  by,
  at,
  process,
  dalbo,
  rows,
  into,
});
