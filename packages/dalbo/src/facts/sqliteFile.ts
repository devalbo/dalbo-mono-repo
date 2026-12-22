import type { DatabaseSync } from "node:sqlite";

/** A SQLite file, open. The type is named here, so no other file in `src/` needs `node:sqlite` (slice-033, Design 1). */
export type SqliteConnection = DatabaseSync;
