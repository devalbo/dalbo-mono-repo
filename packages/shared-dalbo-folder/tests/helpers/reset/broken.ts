import { mkdirSync, readFileSync, rmSync, truncateSync, writeFileSync } from "node:fs";
import { shownWords } from "dalbo-brands";
import { folderPathSchema, type Places } from "#src/node/places.ts";
import { newRecordAt } from "#src/node/making/made.ts";
import { openedToChange, type RawRow } from "#src/node/sqlite.ts";
import { byHand as bySql } from "#tests/helpers/cases/recordBySql.ts";
import { aHome, NOW } from "#tests/helpers/recordOnDisk.ts";
import { dirname } from "node:path";

/** Records that are broken, each in its own way, for the reset's tests (slice-031h6): the ways its plan was tried with. */

export const PAGE = 4096;
const bytesOf = ({ record }: Places, change: (bytes: Buffer) => void) => {
  const bytes = readFileSync(record);
  change(bytes);
  writeFileSync(record, bytes);
};
const homeOf = ({ folder }: Places) => folderPathSchema.parse(dirname(dirname(folder)));

/** A home with a well record of nothing running, all of it in the one file. */
export const homeWithRecord = (): Places => {
  const places = aHome();
  mkdirSync(places.running, { recursive: true });
  newRecordAt(places.record, NOW);
  return places;
};
export const sqlIn = (places: Places, sql: Parameters<typeof bySql>[1]): void => {
  bySql(homeOf(places), sql, false);
};

const RUN_ROW = `insert into check_runs values ('11111111-1111-4111-8111-111111111111', 'cl-rp1', 'check', null, 'dalbo-mono-repo', '/repo',
  null, null, null, 1, 0, '2026-12-24T15:00:00.000Z', null, null)`;

/** Each harm that SQLite can still write over. */
export const HARMED = {
  "a row that can't be read": (places: Places): void => {
    sqlIn(places, RUN_ROW);
  },
  "a table that's gone": (places: Places): void => {
    sqlIn(places, "drop table workers");
  },
  "no format": (places: Places): void => {
    sqlIn(places, "delete from record_format");
  },
  "torn from its second page": (places: Places): void => {
    bytesOf(places, (bytes) => {
      bytes.fill(0xa7, PAGE);
    });
  },
  "torn from its seventh page": (places: Places): void => {
    bytesOf(places, (bytes) => {
      bytes.fill(0xa7, 6 * PAGE);
    });
  },
  "of a schema format SQLite hasn't": (places: Places): void => {
    bytesOf(places, (bytes) => {
      bytes.writeUInt32BE(5, 44);
    });
  },
  "no bytes": ({ record }: Places): void => {
    truncateSync(record);
  },
  "no file": ({ record }: Places): void => {
    rmSync(record);
  },
};
/** One whose every row reads well, and SQLite's own check finds wrong: its fifth page, an index, says that its cells begin where they can't. */
export const indexTorn = (places: Places): void => {
  bytesOf(places, (bytes) => {
    bytes.writeUInt16BE(100, 4 * PAGE + 5);
  });
};
/** Its free list torn past its first link: SQLite's own check says `ok` of it, and it fails once those pages are wanted. */
export const freeListTorn = (places: Places): void => {
  sqlIn(
    places,
    "create table filler (words text); insert into filler select hex(zeroblob(2000)) from (with recursive many(n) as (select 1 union all select n + 1 from many where n < 1500) select n from many); drop table filler; pragma wal_checkpoint(truncate)",
  );
  bytesOf(places, (bytes) => {
    const firstLink = bytes.readUInt32BE(32);
    const second = bytes.readUInt32BE((firstLink - 1) * PAGE);
    bytes.fill(0xa7, (second - 1) * PAGE, second * PAGE);
  });
};
/** Each that has to be cut to nothing first. */
export const NOT_WRITTEN_OVER = {
  "not SQLite's": ({ record }: Places): void => {
    writeFileSync(record, "A".repeat(9000));
  },
  "cut to half its pages": ({ record }: Places): void => {
    truncateSync(record, 5 * PAGE);
  },
  "cut to its first page": ({ record }: Places): void => {
    truncateSync(record, PAGE);
  },
  "cut in the middle of a page": ({ record }: Places): void => {
    truncateSync(record, PAGE / 2);
  },
  "of another page size": (places: Places): void => {
    bytesOf(places, (bytes) => {
      bytes.writeUInt16BE(2 * PAGE, 16);
    });
  },
  "made with other pages": ({ record }: Places): void => {
    // Into the same file, so one that has it open has these pages, and not a file that's been deleted.
    const other = folderPathSchema.parse(`${record}.other`);
    const made = openedToChange(other);
    made.exec(
      shownWords(
        "pragma page_size = 8192; pragma journal_mode = wal; create table other (words text)",
      ),
    );
    made.close();
    writeFileSync(record, readFileSync(other));
    rmSync(other);
  },
  "of a format SQLite hasn't": (places: Places): void => {
    bytesOf(places, (bytes) => {
      bytes.fill(9, 18, 20);
    });
  },
};

/** Not SQLite's, with what SQLite had written beside it still there: a well record's `-wal`, which would go into the new one. */
export const junkWithWal = (places: Places): void => {
  const { record } = places;
  const open = openedToChange(record);
  open.exec(shownWords("create table from_before (words text)"));
  const wal = readFileSync(`${record}-wal`);
  open.close();
  writeFileSync(record, "A".repeat(9000));
  writeFileSync(`${record}-wal`, wal);
};

/** `integrity_check`'s own word, and how many changes the record has. */
export const wellIn = ({ record }: Places): Readonly<RawRow> => {
  const connection = openedToChange(record);
  const [checked] = connection.all(shownWords("pragma integrity_check"));
  const [changes] = connection.all(shownWords("select count(*) as changes from changes"));
  connection.close();
  return { ...checked, ...changes };
};
export const tablesIn = ({ record }: Places): readonly Readonly<RawRow>[] => {
  const connection = openedToChange(record);
  const rows = connection.all(shownWords("select name from sqlite_schema"));
  connection.close();
  return rows.map((row) => ({ ...row }));
};
