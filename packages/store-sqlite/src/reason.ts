import { counted, type Inferred } from "dalbo-brands";
import { DrizzleQueryError } from "drizzle-orm";
import { z } from "zod";
import type { SqliteReason } from "./given.ts";

/** SQLite's own error: drizzle's says the query it ran, and has SQLite's under it. */
export const sqliteReason: SqliteReason = (thrown) =>
  thrown instanceof DrizzleQueryError && thrown.cause !== undefined ? thrown.cause : thrown;

/** SQLite's result code, extended or primary: 5 is busy, 261 busy while a `-wal` is recovered. */
const sqliteCodeSchema = counted("SQLite's result code", z.int().nonnegative());
type SqliteCode = Inferred<typeof sqliteCodeSchema>;

/** SQLite's busy: another connection holds what's asked for. */
const BUSY = 5;

/** SQLite's own error, which has its code. */
const sqliteErrorSchema = z
  .object({ errcode: sqliteCodeSchema })
  .transform(({ errcode }) => errcode);
/** The code of SQLite's error, or of the one that's under it, since drizzle throws its own round SQLite's. */
const codeWithinSchema = z.union([
  sqliteErrorSchema,
  z.object({ cause: sqliteErrorSchema }).transform(({ cause }) => cause),
]);

/** A result code without what extends it, its low byte: 261, busy while the `-wal` is recovered, is 5. */
const primary = (code: SqliteCode): SqliteCode => sqliteCodeSchema.parse(code % 256);

const busySchema = z.preprocess((thrown) => {
  const { data } = codeWithinSchema.safeParse(thrown);
  return data !== undefined && primary(data) === BUSY;
}, z.boolean());
/** Whether SQLite was busy, by the code of what was caught, its low byte 5, so 261 too: what has none wasn't. The one place that tells it. */
export const isBusy = busySchema.parse.bind(busySchema);
