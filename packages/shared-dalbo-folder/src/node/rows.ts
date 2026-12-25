import { type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import {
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

/** What a table has, where `which` holds; a row that's wrong throws, naming the file and the table. */
const rowsOf = <Row>(
  connection: Connection,
  file: FolderPath,
  table: Table,
  schema: z.ZodType<Row>,
  which: ShownWords,
): readonly Row[] => {
  const columns = columnsOf(table).map((column) => quoted(column));
  const rows = connection.all(shownWords(`select ${columns.join(", ")} from ${table} ${which}`));
  const read = z.array(schema).safeParse(rows.map((row) => ({ ...row })));
  if (read.success) return read.data;
  throw new Error(
    `${file} has a row in ${table} that can't be read: ${z.prettifyError(read.error)}`,
  );
};

/** What hasn't ended: each run, its suites, and their workers. */
export const runningIn = (connection: Connection, file: FolderPath): readonly RunAndSuites[] => {
  const { check_runs: runs, suites, workers } = SHARED_TABLES;
  const going = shownWords("where endedAt is null");
  const allSuites = rowsOf(connection, file, "suites", suites, going);
  const allWorkers = rowsOf(connection, file, "workers", workers, shownWords("order by worker"));
  const workersOf = new Map<Suite["id"], readonly TakenWorker[]>();
  for (const each of allWorkers) {
    workersOf.set(each.suite, [...(workersOf.get(each.suite) ?? []), each]);
  }
  return rowsOf(connection, file, "check_runs", runs, going).map((run) => ({
    run,
    suites: allSuites
      .filter((suite) => suite.run === run.id)
      .map((suite) => ({ suite, workers: workersOf.get(suite.id) ?? [] })),
  }));
};

/** A run's suites that have ended, first to last. */
export const endedOf = (
  connection: Connection,
  file: FolderPath,
  run: Suite["run"],
): readonly Suite[] =>
  rowsOf(
    connection,
    file,
    "suites",
    SHARED_TABLES.suites,
    shownWords("where endedAt is not null order by asked"),
  ).filter((suite) => suite.run === run);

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
