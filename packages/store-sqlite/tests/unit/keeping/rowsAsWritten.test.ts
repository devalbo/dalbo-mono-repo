import { openedSqlite, DALBO_SQLITE, openSqliteStore } from "dalbo-store-sqlite";
import {
  agentSchema,
  DEFAULT_LISTS,
  FACTS,
  factTypeNameSchema,
  measureNameSchema,
  type RepoLists,
  stageNameSchema,
  StoreLocked,
  TEN_SECONDS,
} from "dalbo-facts";
import { emptyRawOf, factOf, KIND_NAMES, NODE_TIMING, waitOf } from "dalbo-facts/shared-test";
import type { KindsAsWritten } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import type { SqliteWaiting } from "#src/given.ts";
import { sqliteRowsAsWritten } from "#src/keeping/rowsAsWritten.ts";
import { madeFile, unmadeFile } from "#tests/helpers/madeFile.ts";

/** A store's rows read with no migration run, as whoever brings one up reads them (slice-062a). */

const BUILDER = agentSchema.parse("cl-rv1");

const EVERY_KIND: KindsAsWritten = new Map(
  KIND_NAMES.map((kind) => [factTypeNameSchema.parse(kind), FACTS[kind]]),
);

const WAITING: SqliteWaiting = { lockWait: TEN_SECONDS, timing: NODE_TIMING };

/** dalbo's lists, with the measure and the stage the rows here name. */
const LISTS: RepoLists = {
  ...DEFAULT_LISTS,
  stages: [stageNameSchema.parse("build")],
  measures: [measureNameSchema.parse("check-time")],
};

/** A store with each kind's rows, one full and one with all that can be empty so, and those rows as the store itself lists them. */
const withEveryKind = async () => {
  const file = madeFile();
  await using store = openSqliteStore(
    { ...DALBO_SQLITE, lists: LISTS },
    file,
    BUILDER,
    TEN_SECONDS,
    NODE_TIMING,
  );
  await store.write(
    KIND_NAMES.flatMap((kind) => [factOf(kind, {}), factOf(kind, emptyRawOf(kind))]),
  );
  const lists = await Promise.all(
    KIND_NAMES.map(async (type) => {
      const rows = await store.list(type);
      return rows.map(({ id, author, ...fields }) => ({ type, id, author, fields, at: null }));
    }),
  );
  return { file, listed: new Map(lists.flat().map((row) => [row.id, row])) };
};

describe("SQLite's rows as they were written", () => {
  it(
    "are every kind's, each field as the store gives it, a yes or no as one",
    { tags: ["test-id:U-SQLITE-ROWS-01", "guarantee:store/old-rows-as-they-were"] },
    async () => {
      // Arrange
      const { file, listed } = await withEveryKind();

      // Act
      const rows = sqliteRowsAsWritten(file, EVERY_KIND, WAITING);

      // Assert
      expect(rows).toHaveLength(listed.size);
      expect(new Map(rows.map((row) => [row.id, row]))).toStrictEqual(listed);
    },
  );

  it(
    "are none of a kind that isn't asked for",
    { tags: ["test-id:U-SQLITE-ROWS-02"] },
    async () => {
      // Arrange
      const { file } = await withEveryKind();
      const asked = factTypeNameSchema.parse("sliceAdded");

      // Act
      const rows = sqliteRowsAsWritten(file, new Map([[asked, FACTS.sliceAdded]]), WAITING);

      // Assert
      expect([...new Set(rows.map(({ type }) => type))]).toStrictEqual([asked]);
    },
  );
});

describe("SQLite's rows as they were written, where a table has a column its kind hasn't", () => {
  it("are read without it, all else as it is", { tags: ["test-id:U-SQLITE-ROWS-05"] }, async () => {
    // Arrange
    const { file, listed } = await withEveryKind();
    using db = openedSqlite(file, { waitMs: TEN_SECONDS.ms(), readOnly: false });
    db.exec(
      "ALTER TABLE slice_added ADD COLUMN since_gone TEXT; UPDATE slice_added SET since_gone = 'a'",
    );

    // Act
    const rows = sqliteRowsAsWritten(file, EVERY_KIND, WAITING);

    // Assert
    expect(new Map(rows.map((row) => [row.id, row]))).toStrictEqual(listed);
  });
});

describe("SQLite's rows as they were written, where there are none to give", () => {
  it(
    "are none where a file has no table of dalbo's",
    { tags: ["test-id:U-SQLITE-ROWS-03"] },
    () => {
      // Arrange
      const file = unmadeFile();
      openedSqlite(file, { waitMs: TEN_SECONDS.ms(), readOnly: false }).close();

      // Act, Assert
      expect(sqliteRowsAsWritten(file, EVERY_KIND, WAITING)).toStrictEqual([]);
    },
  );

  it(
    "are refused while another holds the whole file, once the wait's out",
    { tags: ["test-id:U-SQLITE-ROWS-04", "guarantee:store/waits-then-says"] },
    () => {
      // Arrange
      const file = madeFile();
      using other = openedSqlite(file, { waitMs: TEN_SECONDS.ms(), readOnly: false });
      other.exec("PRAGMA locking_mode = EXCLUSIVE; BEGIN EXCLUSIVE");

      // Act, Assert
      expect(() =>
        sqliteRowsAsWritten(file, EVERY_KIND, { ...WAITING, lockWait: waitOf(20) }),
      ).toThrow(StoreLocked);
    },
  );
});
