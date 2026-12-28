import { TEN_SECONDS } from "dalbo-facts";
import { NODE_TIMING } from "dalbo-facts/shared-test";
import type { ListFound } from "dalbo-store-interface";
import { listIn } from "#src/keeping/listOn.ts";
import type { SqliteFile } from "#src/sqliteStore.ts";

/** A SQLite file's list of migrations, as it's found. */
export const listOnceIn = (file: SqliteFile): ListFound =>
  listIn(file, { lockWait: TEN_SECONDS, timing: NODE_TIMING });
