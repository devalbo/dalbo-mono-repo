import { copyFileSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { NODE_TIMING, waitOf } from "dalbo-facts/shared-test";
import { StoreListDiffersError } from "dalbo-store-interface";
import { DALBO_SQLITE, openSqliteStore, type SqliteFile, sqliteKeeping } from "dalbo-store-sqlite";
import { describe, expect, it } from "vitest";
import { emptyPlace, madeFile } from "#tests/helpers/madeFile.ts";

/**
 * A file that's refused, and the `-wal` beside it (slice-062): SQLite puts the one into the other and deletes it as the last connection that can
 * write closes. It does so only where the file is about as long as the `-wal` says, so each is as long as a real store.
 */

/** A `-wal` beside `file` with a write in it that isn't in any file, as a dalbo that was killed leaves. */
const walBeside = (file: SqliteFile): void => {
  const good = madeFile();
  using other = new DatabaseSync(good);
  other.exec("PRAGMA wal_autocheckpoint = 0; CREATE TABLE last_write (x)");
  copyFileSync(`${good}-wal`, `${file}-wal`);
};
const bothOf = (file: SqliteFile) => [file, `${file}-wal`].map((each) => readFileSync(each));

const spoilt = (file: SqliteFile): void => {
  const { size } = statSync(madeFile());
  writeFileSync(file, Buffer.alloc(size, "x"));
};
const putBack = (file: SqliteFile): void => {
  copyFileSync(madeFile(), file);
  using db = new DatabaseSync(file);
  db.exec("DELETE FROM __drizzle_migrations WHERE id = (SELECT max(id) FROM __drizzle_migrations)");
};
const FILES: readonly {
  readonly how: "spoilt" | "an old one put back";
  readonly made: (file: SqliteFile) => void;
}[] = [
  { how: "spoilt", made: spoilt },
  { how: "an old one put back", made: putBack },
];

describe("a file with a newer one's -wal beside it", () => {
  it.each(FILES)("is left as it was, and its -wal, by a look where it's $how", async ({ made }) => {
    // Arrange
    const { folder, file } = emptyPlace();
    made(file);
    walBeside(file);
    const before = bothOf(file);
    const kept = sqliteKeeping(DALBO_SQLITE, { lockWait: waitOf(200), timing: NODE_TIMING });

    // Act
    await kept(folder).listFound();

    // Assert
    expect(bothOf(file)).toStrictEqual(before);
  });
});

describe("a store that's refused as it's opened", () => {
  it.each(FILES)("is left as it was, its -wal too, where it's $how", ({ made }) => {
    // Arrange
    const { file } = emptyPlace();
    made(file);
    walBeside(file);
    const before = bothOf(file);

    // Act, Assert
    expect(() => openSqliteStore(DALBO_SQLITE, file, null, waitOf(200), NODE_TIMING)).toThrow(
      StoreListDiffersError,
    );
    expect(bothOf(file)).toStrictEqual(before);
  });
});

/** An old store closed as it should be: its file alone. */
const oldOne = () => {
  const { folder, file } = emptyPlace();
  putBack(file);
  return { folder, file, before: readdirSync(folder) };
};

describe("an old store that was closed as it should be, no -wal beside it", () => {
  it("has no file more after a look", async () => {
    // Arrange
    const { folder, before } = oldOne();
    const kept = sqliteKeeping(DALBO_SQLITE, { lockWait: waitOf(200), timing: NODE_TIMING });

    // Act
    await kept(folder).listFound();

    // Assert
    expect(readdirSync(folder)).toStrictEqual(before);
  });

  it("has no file more after it's refused as it's opened", () => {
    // Arrange
    const { folder, file, before } = oldOne();

    // Act, Assert
    expect(() => openSqliteStore(DALBO_SQLITE, file, null, waitOf(200), NODE_TIMING)).toThrow(
      StoreListDiffersError,
    );
    expect(readdirSync(folder)).toStrictEqual(before);
  });
});
