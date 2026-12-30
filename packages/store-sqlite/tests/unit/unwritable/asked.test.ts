import { type SqliteFile, sqliteFileSchema } from "dalbo-store-sqlite";
import { type Asking, checkWritable } from "#src/sqliteFile.ts";
import { describe, expect, it, vi } from "vitest";
import { filePathSchema } from "dalbo-facts";

/** A SQLite file dalbo can't write, found before SQLite opens it (slice-031a, item 54): each path it asks about. */

const FILE = sqliteFileSchema.parse("/stores/a/dalbo-db.sqlite");

const [WAL, SHM, FOLDER] = [`${FILE}-wal`, `${FILE}-shm`, "/stores/a"].map((path) =>
  filePathSchema.parse(path),
);

/** What asking a path says, for those that don't say "yes". */
type Said = readonly (readonly [Parameters<Asking>[0] | undefined, ReturnType<Asking>])[];

/** What `run` throws, or null. */
const thrownBy = (run: () => void) => {
  try {
    run();
    return null;
  } catch (error) {
    return error;
  }
};

/** What's thrown of a file whose paths answer as `said`, "yes" unless it says; and each path asked, in order. */
const askedIn = (file: SqliteFile, said: Said) => {
  const asking = vi.fn<Asking>((path) => new Map(said).get(path) ?? "yes");
  const thrown = thrownBy(() => {
    checkWritable(file, asking);
  });
  return { asked: asking.mock.calls.flat(), thrown };
};
const askedOf = (...said: Said) => askedIn(FILE, said);

describe("whether a store's file can be written", () => {
  it.each([filePathSchema.parse(FILE), WAL, SHM])("names %s when it's what can't be", (path) => {
    // Act, Assert
    expect(askedOf([path, "EACCES"]).thrown).toMatchObject({
      name: "StoreUnwritableError",
      path,
      code: "EACCES",
    });
  });

  it("asks nothing of the folder with both beside the file", () => {
    // Act, Assert
    expect(askedOf()).toStrictEqual({ asked: [FILE, `${FILE}-wal`, `${FILE}-shm`], thrown: null });
  });

  it.each(["-wal", "-shm"])(
    "asks the folder with no %s in it, which SQLite has to make",
    (gone) => {
      // Act
      const { thrown } = askedOf(
        [filePathSchema.parse(`${FILE}${gone}`), "not there"],
        [FOLDER, "EROFS"],
      );

      // Assert
      expect(thrown).toMatchObject({ path: "/stores/a", code: "EROFS" });
    },
  );

  it("asks each path once, one gone as it's asked no refusal: SQLite takes both away as it closes", () => {
    // Act
    const gone = askedOf([WAL, "not there"], [SHM, "not there"]);

    // Assert
    expect(gone).toStrictEqual({
      asked: [FILE, `${FILE}-wal`, `${FILE}-shm`, "/stores/a"],
      thrown: null,
    });
  });

  it("asks nothing of a store in memory", () => {
    // Act, Assert
    expect(askedIn(sqliteFileSchema.parse(":memory:"), [])).toStrictEqual({
      asked: [],
      thrown: null,
    });
  });
});
