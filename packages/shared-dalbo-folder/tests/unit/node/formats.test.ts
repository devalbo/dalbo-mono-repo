import { type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { openedToChange } from "#src/node/sqlite.ts";
import { aHome, opened } from "#tests/helpers/recordOnDisk.ts";

/**
 * Each format has all that the one before has (slice-031h2, "Every version of dalbo, one file"; cl-rp1's case 34). Dalbos of every
 * age share one file, so **what's here is never edited:** a later format has a list of its own, of what it adds. One that changes the
 * SQL and the schemas together would pass every other test, and stop every dalbo that's older.
 */

type Table = "record_format" | "check_runs" | "suites" | "workers" | "changes" | "who_has_what";
/** As SQLite says it: a column's name and type, `!` where it can't be null, `key` where it's the table's. */
const FORMAT_1: Readonly<Record<Table, ShownWords>> = {
  record_format: shownWords("format integer!, oldestAllowed integer!"),
  check_runs: shownWords(
    "id text! key, who text, command text!, purpose text, workspace text!, folder text!, branch text, commit text, uncommitted integer, format integer!, pid integer!, since text!, endedAt text, exitCode integer",
  ),
  suites: shownWords(
    "id text! key, run text!, package text!, tests text!, most integer!, least integer!, typed integer!, watching integer!, workspaceMost integer, asked integer!, usualSeconds integer, pid integer!, askedAt text!, startedAt text, had integer, done integer!, of integer!, progressAt text, endedAt text, ended text",
  ),
  workers: shownWords("worker integer! key, suite text!, doing text, doingSince text"),
  changes: shownWords(
    "number integer! key, at text!, what text!, run text, suite text, used integer!, limit integer!",
  ),
  who_has_what: shownWords(
    "who text, command text, purpose text, workspace text, branch text, package text, tests text, done integer, of integer, worker integer, doing text, doingSince text, askedAt text, startedAt text",
  ),
};

/** A table's columns in a record made now. */
const columnsNow = (table: ShownWords) => {
  const places = aHome();
  opened(places);
  const connection = openedToChange(places.record);
  const columns = connection
    .all(shownWords(`pragma table_info(${table})`))
    .map(
      ({ name, type, notnull, pk }) =>
        `${String(name)} ${String(type).toLowerCase()}${notnull === 1 ? "!" : ""}${pk === 0 ? "" : " key"}`,
    );
  connection.close();
  return columns;
};
/** What format 2 adds, and nothing in it changes either (slice-031h1). */
const FORMAT_2 = {
  usual_times: shownWords(
    "workspace text! key, package text! key, tests text! key, seconds integer!, at text!",
  ),
};
const tablesOf = (format: Readonly<Record<ShownWords, ShownWords>>) =>
  Object.entries(format).map(([table, had]) => ({
    table: shownWords(table),
    had: had.split(", "),
  }));
const TABLES = tablesOf(FORMAT_1);

describe("a record made now, to a dalbo of format 2", () => {
  it.each(tablesOf(FORMAT_2))("has $table, as it was", ({ table, had }) => {
    // Act, Assert
    expect(columnsNow(table)).toEqual(had);
  });
});

describe("a record made now, to a dalbo of format 1", () => {
  it.each(TABLES)("has every column it knows in $table, as it was", ({ table, had }) => {
    // Arrange
    const known = new Set(had);

    // Act
    const now = columnsNow(table);

    // Assert
    expect(now.filter((column) => known.has(column))).toEqual(had);
  });

  it.each(TABLES)("needs nothing in $table that it wouldn't write", ({ table, had }) => {
    // Arrange
    const known = new Set(had);

    // Act
    const added = columnsNow(table).filter((column) => !known.has(column));

    // Assert
    expect(added.filter((column) => column.includes("!"))).toEqual([]);
  });
});
