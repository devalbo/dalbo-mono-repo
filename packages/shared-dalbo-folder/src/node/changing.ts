import { shownWords } from "dalbo-brands";
import type { Workers } from "#src/machine.contract.ts";
import type { RecordChanges } from "#src/sharedDalboFolder.contract.ts";
import { type LivingId, type Moment, type Suite, suiteSchema } from "#src/sharedRecord.contract.ts";
import { written } from "./rows.ts";
import type { Connection } from "./sqlite.ts";

/** What one change writes, inside its transaction (slice-031h2, Design 2), in the contract's order. */

const GONE = suiteSchema.shape.ended.unwrap().parse("gone");

type Happened = readonly [
  what: "run-started" | "asked" | "started" | "ended",
  run: LivingId,
  suite: LivingId | null,
];

const started = (run: LivingId): Happened => ["run-started", run, null];
const startedOrAsked = ({ id, run, startedAt }: Suite): Happened =>
  startedAt === null ? ["asked", run, id] : ["started", run, id];

/** One that's ended: its row says so, and its workers' rows go. One said ended before is written over, `gone` by `abandoned`. */
const endedIn = (
  connection: Connection,
  { id, how, exitCode }: RecordChanges["ended"][number],
  now: Moment,
) => {
  connection.run(
    shownWords("update check_runs set endedAt = ?, exitCode = coalesce(?, exitCode) where id = ?"),
    [now, exitCode, id],
  );
  connection.run(shownWords("update suites set endedAt = ?, ended = ? where id = ?"), [
    now,
    how,
    id,
  ]);
  connection.run(shownWords("delete from workers where suite = ?"), [id]);
};

const told = (connection: Connection, { doing = [], needs, progress }: RecordChanges) => {
  for (const { worker, doing: on, doingSince } of doing) {
    connection.run(shownWords("update workers set doing = ?, doingSince = ? where worker = ?"), [
      on,
      doingSince,
      worker,
    ]);
  }
  if (needs !== undefined) {
    connection.run(shownWords("update suites set least = ? where id = ?"), [needs.least, needs.id]);
  }
  if (progress === undefined) return;
  connection.run(shownWords('update suites set done = ?, "of" = ?, progressAt = ? where id = ?'), [
    progress.done,
    progress.of,
    progress.progressAt,
    progress.id,
  ]);
};

/**
 * A suite whose run isn't there ends, and a worker whose suite isn't there, or has ended, is free (Design 7). The database refuses to
 * make either, so something else wrote it; left there, its worker is in no suite's count and in everybody's way.
 */
export const lostFreed = (connection: Connection, now: Moment): void => {
  connection.run(
    shownWords(
      `update suites set endedAt = ?, ended = ? where endedAt is null
       and run not in (select id from check_runs where endedAt is null)`,
    ),
    [now, GONE],
  );
  connection.run(
    shownWords(
      "delete from workers where suite not in (select id from suites where endedAt is null)",
    ),
    [],
  );
};

/** When a change was made, and the computer's limit then. */
export interface MadeAt {
  readonly now: Moment;
  readonly limit: Workers;
}

/** A row in `changes` for each thing that happened, with the workers in use once all of it had. */
const kept = (connection: Connection, happened: readonly Happened[], { now, limit }: MadeAt) => {
  const row = shownWords(
    `insert into changes (number, at, what, run, suite, used, "limit")
     select (select max(number) + 1 from changes), ?, ?, coalesce(s.run, r.id), s.id, (select count(*) from workers), ?
     from (select ? as id) asked left join suites s on s.id = asked.id left join check_runs r on r.id = asked.id`,
  );
  for (const [what, run, suite] of happened) connection.run(row, [now, what, limit, suite ?? run]);
};

export const applied = (connection: Connection, changes: RecordChanges, at: MadeAt): void => {
  const { run, suite, workers = [], ended } = changes;
  if (run !== undefined) written(connection, "check_runs", run);
  if (suite !== undefined) written(connection, "suites", suite);
  for (const each of ended) endedIn(connection, each, at.now);
  for (const { worker, suite: its, doing, doingSince } of workers) {
    connection.run(
      shownWords("insert into workers (worker, suite, doing, doingSince) values (?, ?, ?, ?)"),
      [worker, its, doing, doingSince],
    );
  }
  told(connection, changes);
  kept(
    connection,
    [
      ...(run === undefined ? [] : [started(run.id)]),
      ...(suite === undefined ? [] : [startedOrAsked(suite)]),
      ...ended.map(({ id }): Happened => ["ended", id, null]),
    ],
    at,
  );
};
