import { type Asking, checkWritable } from "#src/sqliteFile.ts";
import { type SqliteFile, sqliteFileSchema } from "#src/sqliteStore.ts";
import { describe, expect, it, vi } from "vitest";

/** A SQLite file dalbo can't write, found before SQLite opens it (slice-031a, item 54): each path it asks about. */

const FILE = sqliteFileSchema.parse("/stores/a/dalbo-db.sqlite");

type Path = Parameters<Asking>[0];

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
const askedIn = (file: SqliteFile, said: Readonly<Record<Path, ReturnType<Asking>>>) => {
  const asking = vi.fn<Asking>((path) => said[path] ?? "yes");
  const thrown = thrownBy(() => {
    checkWritable(file, asking);
  });
  return { asked: asking.mock.calls.flat(), thrown };
};
const askedOf = (said: Readonly<Record<Path, ReturnType<Asking>>>) => askedIn(FILE, said);

describe("whether a store's file can be written", () => {
  it.each([FILE, `${FILE}-wal`, `${FILE}-shm`])("names %s when it's what can't be", (path) => {
    // Act, Assert
    expect(askedOf({ [path]: "no" }).thrown).toMatchObject({ name: "StoreUnwritable", path });
  });

  it("asks nothing of the folder with both beside the file", () => {
    // Act, Assert
    expect(askedOf({})).toEqual({ asked: [FILE, `${FILE}-wal`, `${FILE}-shm`], thrown: null });
  });

  it.each(["-wal", "-shm"])(
    "asks the folder with no %s in it, which SQLite has to make",
    (gone) => {
      // Act
      const { thrown } = askedOf({ [`${FILE}${gone}`]: "not there", "/stores/a": "no" });

      // Assert
      expect(thrown).toMatchObject({ path: "/stores/a" });
    },
  );

  it("asks each path once, one gone as it's asked no refusal: SQLite takes both away as it closes", () => {
    // Act
    const gone = askedOf({ [`${FILE}-wal`]: "not there", [`${FILE}-shm`]: "not there" });

    // Assert
    expect(gone).toEqual({
      asked: [FILE, `${FILE}-wal`, `${FILE}-shm`, "/stores/a"],
      thrown: null,
    });
  });

  it("asks nothing of a store in memory", () => {
    // Act, Assert
    expect(askedIn(sqliteFileSchema.parse(":memory:"), {})).toEqual({ asked: [], thrown: null });
  });
});
