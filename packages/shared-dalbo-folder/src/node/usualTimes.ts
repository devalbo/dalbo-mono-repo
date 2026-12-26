import { shownWords } from "dalbo-brands";
import {
  type RecordChangesWithUsualTimes,
  RECORD_FORMAT_WITH_USUAL_TIMES,
  type UsualTime,
  type UsualTimesNeeded,
  usualTimeSchema,
} from "#src/heaviest.contract.ts";
import type { FolderPath } from "./places.ts";
import { formatIn, readFrom } from "./rows.ts";
import type { Connection } from "./sqlite.ts";

/** How long each suite's tests usually take, a row each workspace, package and kind, for the whole computer (slice-031h1, Design 6). */

/** None where no worktree has kept one, nor where an older dalbo made the record and nothing has changed it since. */
export const usualTimeIn = (
  connection: Connection,
  file: FolderPath,
  { workspace, package: its, tests }: Parameters<UsualTimesNeeded["usualTime"]>[0],
): UsualTime | null => {
  if (formatIn(connection, file).format < RECORD_FORMAT_WITH_USUAL_TIMES) return null;
  const [row] = connection.all(
    shownWords(
      "select workspace, package, tests, seconds, at from usual_times where workspace = ? and package = ? and tests = ?",
    ),
    [workspace, its, tests],
  );
  return row === undefined
    ? null
    : readFrom(file, "usual_times", () => usualTimeSchema.parse({ ...row }));
};

/** The row of its three, put in or written over. */
export const usualTimeWritten = (
  connection: Connection,
  { usualTime }: RecordChangesWithUsualTimes,
): void => {
  if (usualTime === undefined) return;
  const { workspace, package: its, tests, seconds, at } = usualTimeSchema.parse(usualTime);
  connection.run(
    shownWords(
      `insert into usual_times (workspace, package, tests, seconds, at) values (?, ?, ?, ?, ?)
       on conflict (workspace, package, tests) do update set seconds = excluded.seconds, at = excluded.at`,
    ),
    [workspace, its, tests, seconds, at],
  );
};
