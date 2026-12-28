import { evoluWhy, type SqliteCode, sqliteNumberOf, type Thrown } from "./faultRead.ts";

/** A write Evolu didn't take. Its words are Evolu's type and message, and `errcode` SQLite's number, where it had one. */
export class EvoluRefusedError extends Error {
  readonly errcode: SqliteCode | null;

  constructor(thrown: Thrown) {
    super(`Evolu didn't store the facts: ${evoluWhy(thrown)}`);
    this.name = "EvoluRefusedError";
    this.errcode = sqliteNumberOf(thrown);
  }
}
