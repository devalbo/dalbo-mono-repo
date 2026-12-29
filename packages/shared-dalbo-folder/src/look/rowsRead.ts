import { shownWords } from "dalbo-brands";
import type { ChecksNotSeen, ChecksNow } from "#src/checksNow.contract.ts";
import type { Places } from "#src/node/places.ts";
import { everRunIn, formatIn, runningIn } from "#src/node/rows.ts";
import type { Connection } from "#src/node/sqlite.ts";
import { RECORD_FORMAT, type RunAndSuites } from "#src/sharedRecord.contract.ts";
import { type NotRead, tried, type WasRead } from "./tried.ts";

/** The record's rows, read of a connection that only reads, or why they can't be (slice-046f1). */

export type OpenRecord = Connection;
type At = Pick<Places, "record">;

/** Every open run, its suites and their workers as of one change, though others are being made. */
export const openIn = (
  record: OpenRecord,
  places: At,
): WasRead<readonly RunAndSuites[]> | NotRead =>
  tried(places.record, () => {
    record.exec(shownWords("begin"));
    const open = runningIn(record, places.record);
    record.exec(shownWords("commit"));
    return open;
  });

/** Why this dalbo may not read the record, or null where it may: a newer one has closed it, or its format can't be read. */
export const closedToThis = (record: OpenRecord, places: At): ChecksNotSeen | null => {
  const format = tried(places.record, () => formatIn(record, places.record));
  if (format.is !== "read") return format;
  const { oldestAllowed } = format.read;
  if (oldestAllowed <= RECORD_FORMAT) return null;
  const file = shownWords(places.record);
  return { is: "needs-newer", file, needs: oldestAllowed, knows: RECORD_FORMAT };
};

/** Each branch and folder that a run was ever of. */
export const everIn = (record: OpenRecord, places: At): WasRead<ChecksNow["everRun"]> | NotRead =>
  tried(places.record, () => everRunIn(record, places.record));
