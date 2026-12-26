import { counted, type Inferred, type ShownWords } from "dalbo-brands";
import { agentSchema, sliceIdSchema, sliceStateSchema, timestampSchema } from "dalbo-facts";
import { z } from "zod";

/**
 * slice-046c: `dalbo view clankers`, every clanker and whom to poll. By cl-albo1, 2026-12-24. Pure, over rows; in
 * `packages/dalbo/src/pages/views/`.
 */

/** What a clanker's last message was about: a slice, and where that stands now. It isn't what the clanker is on. */
export const lastAboutSchema = z.strictObject({
  slice: sliceIdSchema,
  /** Null where the slice has no state. */
  state: sliceStateSchema.nullable(),
});
export type LastAbout = Inferred<typeof lastAboutSchema>;

/** One clanker as shown. Null is `-`: dalbo knows there's nothing. */
export const clankerRowSchema = z.strictObject({
  agent: agentSchema,
  /** When it last ran `poll`, and that was done. One with `--check` marks nothing seen, so it isn't counted. Null: never. */
  polledAt: timestampSchema.nullable(),
  unread: counted("messages to a clanker, not seen", z.int().nonnegative()),
  /** Its last command of any kind but a `poll --check`, which a hook runs and the clanker doesn't. Null: none. */
  didAt: timestampSchema.nullable(),
  /** Null where its last message names no slice. */
  lastAbout: lastAboutSchema.nullable(),
});
export type ClankerRow = Inferred<typeof clankerRowSchema>;

/**
 * Whoever most needs a poll first: those with any unread, the longest since a poll first, never before any; then the rest, the same.
 * Two alike go by name.
 */
export type ClankersInOrder = (rows: readonly ClankerRow[]) => readonly ClankerRow[];

/** The answer in words, `now` being when it was asked: "12 min", "3 h 5 min", "2 days". */
export type ClankersPrinted = (
  rows: readonly ClankerRow[],
  now: Inferred<typeof timestampSchema>,
) => ShownWords;
