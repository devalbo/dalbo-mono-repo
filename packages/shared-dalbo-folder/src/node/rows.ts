import { type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import type { ChecksNow } from "#src/checksNow.contract.ts";
import {
  type RecordChange,
  recordChangeSchema,
  type RecordFormat,
  recordFormatSchema,
  type RunAndSuites,
  SHARED_TABLES,
  type Suite,
  type TakenWorker,
} from "#src/sharedRecord.contract.ts";
import type { FolderPath } from "./places.ts";
import type { Connection, RowValue } from "./sqlite.ts";

/** Rows of the record, each by its table's own schema, written and read (slice-031h2). Columns are asked for by name. */

type Table = "check_runs" | "suites" | "workers";

const columnsOf = (table: Table): readonly ShownWords[] =>
  Object.keys(SHARED_TABLES[table].shape).map((column) => shownWords(column));
const quoted = (column: ShownWords) => `"${column}"`;

/** What's read by a table's schema; a row that's wrong throws, naming the file and the table. */
const readFrom = <Read>(
  file: FolderPath,
  table: keyof typeof SHARED_TABLES,
  read: () => Read,
): Read => {
  try {
    return read();
  } catch (error) {
    const why = z.prettifyError(z.instanceof(z.ZodError).parse(error));
    throw new Error(`${file} has a row in ${table} that can't be read: ${why}`, { cause: error });
  }
};

/** What's asked of a table: its rows by its own schema, where `which` holds. */
interface Asked<Row> {
  readonly table: Table;
  readonly schema: z.ZodType<Row>;
  readonly which: ShownWords;
  /** In place of the `?`s of `which`, where it has any. */
  readonly values?: readonly RowValue[];
}

const rowsOf = <Row>(
  connection: Connection,
  file: FolderPath,
  { table, schema, which, values }: Asked<Row>,
): readonly Row[] => {
  const columns = columnsOf(table).map((column) => quoted(column));
  const rows = connection.all(
    shownWords(`select ${columns.join(", ")} from ${table} ${which}`),
    values,
  );
  return readFrom(file, table, () => rows.map((row) => schema.parse({ ...row })));
};

/** The record's last change. */
export const lastIn = (connection: Connection, file: FolderPath): RecordChange => {
  const [last] = connection.all(
    shownWords("select number, at from changes order by number desc limit 1"),
  );
  return readFrom(file, "changes", () => recordChangeSchema.parse({ ...last }));
};

export const formatIn = (connection: Connection, file: FolderPath): RecordFormat => {
  const [format] = connection.all(shownWords("select format, oldestAllowed from record_format"));
  return readFrom(file, "record_format", () => recordFormatSchema.parse({ ...format }));
};

/** What hasn't ended: each run, its suites, and their workers. */
export const runningIn = (connection: Connection, file: FolderPath): readonly RunAndSuites[] => {
  const { check_runs: runs, suites, workers } = SHARED_TABLES;
  const which = shownWords("where endedAt is null");
  const allSuites = rowsOf(connection, file, { table: "suites", schema: suites, which });
  const allWorkers = rowsOf(connection, file, {
    table: "workers",
    schema: workers,
    which: shownWords("order by worker"),
  });
  const workersOf = new Map<Suite["id"], readonly TakenWorker[]>();
  for (const each of allWorkers) {
    workersOf.set(each.suite, [...(workersOf.get(each.suite) ?? []), each]);
  }
  return rowsOf(connection, file, { table: "check_runs", schema: runs, which }).map((run) => ({
    run,
    suites: allSuites
      .filter((suite) => suite.run === run.id)
      .map((suite) => ({ suite, workers: workersOf.get(suite.id) ?? [] })),
  }));
};

/** Every row of every table but `changes`, and its last: read to see that each can be (slice-031h6). */
export const allReadIn = (connection: Connection, file: FolderPath): void => {
  const { check_runs: runs, suites, workers } = SHARED_TABLES;
  const which = shownWords("");
  formatIn(connection, file);
  lastIn(connection, file);
  rowsOf(connection, file, { table: "check_runs", schema: runs, which });
  rowsOf(connection, file, { table: "suites", schema: suites, which });
  rowsOf(connection, file, { table: "workers", schema: workers, which });
};

/** Each branch and folder that any run has ever had, once each, those long ended too. */
export const everRunIn = (connection: Connection, file: FolderPath): ChecksNow["everRun"] => {
  const placeSchema = SHARED_TABLES.check_runs.pick({ branch: true, folder: true });
  const rows = connection.all(shownWords("select distinct branch, folder from check_runs"));
  return readFrom(file, "check_runs", () => rows.map((row) => placeSchema.parse({ ...row })));
};

/** A run's suites that have ended, first to last. No other run's is read, so one that's wrong there stops nobody (slice-031h7). */
export const endedOf = (
  connection: Connection,
  file: FolderPath,
  run: Suite["run"],
): readonly Suite[] =>
  rowsOf(connection, file, {
    table: "suites",
    schema: SHARED_TABLES.suites,
    which: shownWords("where run = ? and endedAt is not null order by asked"),
    values: [run],
  });

/** A row put in, or where it's there, its columns of this format written over and any other left as it was. */
export const written = (
  connection: Connection,
  table: "check_runs" | "suites",
  given: RunAndSuites["run"] | Suite,
): void => {
  const columns = columnsOf(table);
  const row: Readonly<Record<ShownWords, RowValue>> = SHARED_TABLES[table].parse(given);
  const values = new Map(Object.entries(row));
  const names = columns.map((column) => quoted(column)).join(", ");
  const places = columns.map(() => "?").join(", ");
  const set = columns.map((column) => `${quoted(column)} = excluded.${quoted(column)}`).join(", ");
  connection.run(
    shownWords(
      `insert into ${table} (${names}) values (${places}) on conflict (id) do update set ${set}`,
    ),
    columns.map((column) => values.get(column) ?? null),
  );
};
