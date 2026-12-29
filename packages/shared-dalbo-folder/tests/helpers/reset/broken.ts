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
  "a row that can't be read": (places: Places) => {
    sqlIn(places, RUN_ROW);
  },
  "a table that's gone": (places: Places) => {
    sqlIn(places, "drop table workers");
  },
  "no format": (places: Places) => {
    sqlIn(places, "delete from record_format");
  },
  "torn from its second page": (places: Places) => {
    bytesOf(places, (bytes) => {
      bytes.fill(0xa7, PAGE);
    });
  },
  "torn from its seventh page": (places: Places) => {
    bytesOf(places, (bytes) => {
      bytes.fill(0xa7, 6 * PAGE);
    });
  },
  "no bytes": ({ record }: Places) => {
    truncateSync(record);
  },
  "no file": ({ record }: Places) => {
    rmSync(record);
  },
};
/** One whose every row reads well, and SQLite's own check finds wrong: its fifth page, an index, says that its cells begin where they can't. */
export const indexTorn = (places: Places): void => {
  bytesOf(places, (bytes) => {
    bytes.writeUInt16BE(100, 4 * PAGE + 5);
  });
};
/** Each that has to be cut to nothing first. */
export const NOT_WRITTEN_OVER = {
  "not SQLite's": ({ record }: Places) => {
    writeFileSync(record, "A".repeat(9000));
  },
  "cut to half its pages": ({ record }: Places) => {
    truncateSync(record, 5 * PAGE);
  },
  "cut to its first page": ({ record }: Places) => {
    truncateSync(record, PAGE);
  },
  "cut in the middle of a page": ({ record }: Places) => {
    truncateSync(record, PAGE / 2);
  },
  "of another page size": (places: Places) => {
    bytesOf(places, (bytes) => {
      bytes.writeUInt16BE(2 * PAGE, 16);
    });
  },
  "of a format SQLite hasn't": (places: Places) => {
    bytesOf(places, (bytes) => {
      bytes.fill(9, 18, 20);
    });
  },
};

/** `integrity_check`'s own word, and how many changes the record has. */
export const wellIn = ({ record }: Places): Readonly<RawRow> => {
  const connection = openedToChange(record);
  const [checked] = connection.all(shownWords("pragma integrity_check"));
  const [changes] = connection.all(shownWords("select count(*) as changes from changes"));
  connection.close();
  return { ...checked, ...changes };
};
