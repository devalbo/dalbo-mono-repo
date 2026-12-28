import { counted, type Inferred } from "dalbo-brands";
import { DrizzleQueryError } from "drizzle-orm";
import { z } from "zod";
import type { IsBusy, SqliteReason } from "./given.ts";

/** SQLite's own error: drizzle's says the query it ran, and has SQLite's under it. */
export const sqliteReason: SqliteReason = (thrown) =>
  thrown instanceof DrizzleQueryError && thrown.cause !== undefined ? thrown.cause : thrown;

/** SQLite's result code, extended or primary: 5 is busy, 261 busy while a `-wal` is recovered. */
const sqliteCodeSchema = counted("SQLite's result code", z.int().nonnegative());
type SqliteCode = Inferred<typeof sqliteCodeSchema>;

/** SQLite's busy: another connection holds what's asked for. */
const BUSY = 5;

/** SQLite's result code, or null for what isn't SQLite's error. */
export const errcodeOf = (thrown: unknown): SqliteCode | null => {
  const code = sqliteCodeSchema.safeParse(
    thrown instanceof Error && "errcode" in thrown ? thrown.errcode : null,
  );
  return code.success ? code.data : null;
};

/** A result code without what extends it, its low byte: 261, busy while the `-wal` is recovered, is 5. */
export const primary = (code: SqliteCode): SqliteCode => sqliteCodeSchema.parse(code % 256);

/** Whether SQLite was busy: by the error's code, or its cause's, since Drizzle throws its own round SQLite's. */
export const isBusy: IsBusy = (thrown) => {
  const code = errcodeOf(thrown) ?? errcodeOf(thrown instanceof Error ? thrown.cause : null);
  return code !== null && primary(code) === BUSY;
};
