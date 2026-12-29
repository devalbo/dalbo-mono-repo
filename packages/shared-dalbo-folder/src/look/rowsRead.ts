import { shownWords } from "dalbo-brands";
import type { Places } from "#src/node/places.ts";
import { everRunIn, formatIn, runningIn } from "#src/node/rows.ts";
import type { Connection } from "#src/node/sqlite.ts";
import type { CheckRun, RecordFormat, RunAndSuites } from "#src/sharedRecord.contract.ts";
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

export const formatOf = (record: OpenRecord, places: At): WasRead<RecordFormat> | NotRead =>
  tried(places.record, () => formatIn(record, places.record));

/** Each branch and folder that a run was ever of. */
export const everIn = (
  record: OpenRecord,
  places: At,
): WasRead<readonly Pick<CheckRun, "branch" | "folder">[]> | NotRead =>
  tried(places.record, () => everRunIn(record, places.record));
