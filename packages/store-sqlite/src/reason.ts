import { DrizzleQueryError } from "drizzle-orm";
import type { SqliteReason } from "./given.ts";

/** SQLite's own error: drizzle's says the query it ran, and has SQLite's under it. */
export const sqliteReason: SqliteReason = (thrown) =>
  thrown instanceof DrizzleQueryError && thrown.cause !== undefined ? thrown.cause : thrown;
