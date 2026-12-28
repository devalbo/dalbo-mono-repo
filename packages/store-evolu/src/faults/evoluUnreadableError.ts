import type { EvoluFile, EvoluFolder } from "#src/node/files.ts";
import { evoluWhy, type SqliteCode, sqliteNumberOf, type Thrown } from "./faultRead.ts";

/** An author's Evolu database that can't be opened or read: which, by its file, or by Evolu's folder where it has none yet. */
export class EvoluUnreadableError extends Error {
  readonly file: EvoluFile | EvoluFolder;
  readonly errcode: SqliteCode | null;

  constructor(file: EvoluFile | EvoluFolder, thrown: Thrown) {
    super(`${file} can't be read: ${evoluWhy(thrown)}`);
    this.name = "EvoluUnreadableError";
    this.file = file;
    this.errcode = sqliteNumberOf(thrown);
  }
}
