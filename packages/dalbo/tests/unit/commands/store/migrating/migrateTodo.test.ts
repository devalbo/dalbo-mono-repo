import { listFoundSchema } from "dalbo-store-interface";
import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import {
  type MigrateTodo,
  migrateTodoSchema,
} from "#src/commands/store/migrating/migrateTodo.contract.ts";
import { migrateTodoOf } from "#src/commands/store/migrating/migrateTodo.ts";
import { versionToDo } from "#src/commands/store/migrating/standing.ts";
import { storeIdSchema } from "#src/facts/layout/config.ts";
import { listOf, UNREADABLE } from "#tests/helpers/storeConfigs.ts";
import { namesOf, SIXTH, versionOnes } from "#tests/unit/facts/layout/version/seen.ts";

/** What `facts migrate` does with SQLite's store, by its list and its config's version (slice-062, Designs 5 and 6). */

const SQLITE = storeIdSchema.parse("sqlite");
const FOURTH = versionOnes("fourth");
const LAST = versionOnes("last");
/** A file at the fourth, and one at the last. */
const AT_FOURTH = listOf(VERSION_1.slice(0, 4));
const AT_LAST = listOf(VERSION_1);

/** A file brought up as `rest` says, but for the last migration, which it lacks. */
const bringing = (rest: Partial<Extract<MigrateTodo, { readonly is: "bring-up" }>>): MigrateTodo =>
  migrateTodoSchema.parse({
    is: "bring-up",
    configFirst: null,
    missing: [LAST.name],
    rowsFrom: "the-file",
    ...rest,
  });

describe("what facts migrate does with a file this dalbo knows (slice-062, Designs 5 and 6)", () => {
  it("does nothing where the file and its config are both this dalbo's", () => {
    // Act
    const todo = migrateTodoOf(AT_LAST, LAST, VERSION_1);

    // Assert
    expect(todo).toStrictEqual({ is: "nothing" });
    expect(versionToDo(SQLITE, todo)).toStrictEqual({ is: "current" });
  });

  it("adds what an older file lacks, its rows its own", () => {
    // Act
    const todo = migrateTodoOf(AT_FOURTH, FOURTH, VERSION_1);

    // Assert
    expect(todo).toStrictEqual(bringing({}));
    expect(versionToDo(SQLITE, todo)).toStrictEqual({
      is: "older",
      why: [{ why: "migrations", store: SQLITE, missing: [LAST.name] }],
    });
  });

  it("puts the config to an old file's own version first, where one was put back", () => {
    // Act
    const todo = migrateTodoOf(AT_FOURTH, LAST, VERSION_1);

    // Assert
    expect(todo).toStrictEqual(bringing({ configFirst: FOURTH }));
  });

  it("takes the rows from the stopped run's backup, where the file is past its config", () => {
    // Arrange
    const second = versionOnes("second");

    // Act
    const whole = migrateTodoOf(AT_LAST, FOURTH, VERSION_1);
    const behindToo = migrateTodoOf(AT_FOURTH, second, VERSION_1);

    // Assert
    expect(whole).toStrictEqual(bringing({ missing: [], rowsFrom: { backupAt: FOURTH } }));
    expect(versionToDo(SQLITE, whole)).toMatchObject({ is: "older", why: [{ missing: [] }] });
    expect(behindToo).toStrictEqual(bringing({ rowsFrom: { backupAt: second } }));
  });
});

describe("what facts migrate won't touch (slice-062, Design 5)", () => {
  it("refuses a config whose version it doesn't know, whatever the file has", () => {
    // Act
    const todos = [AT_FOURTH, AT_LAST, UNREADABLE].map((list) =>
      migrateTodoOf(list, SIXTH, VERSION_1),
    );

    // Assert
    expect(todos).toStrictEqual(
      Array.from({ length: 3 }, () => ({ is: "config-unknown", version: SIXTH.name })),
    );
    expect(todos.map((todo) => versionToDo(SQLITE, todo))).toStrictEqual(
      Array.from({ length: 3 }, () => ({ is: "diverged", unknown: { migration: SIXTH.name } })),
    );
  });

  it("refuses a file that's another dalbo's, empty, gone or unreadable, as an open does", () => {
    // Arrange
    const files = [
      listOf([...VERSION_1, SIXTH]),
      listOf([]),
      listFoundSchema.parse({ is: "no-file" }),
      UNREADABLE,
    ];

    // Act
    const said = files.map((list) => versionToDo(SQLITE, migrateTodoOf(list, LAST, VERSION_1)));

    // Assert
    expect(said).toStrictEqual([
      { is: "diverged", unknown: { migration: SIXTH.name } },
      { is: "not-dalbos", store: SQLITE },
      { is: "missing", stores: [SQLITE] },
      { ...UNREADABLE, store: SQLITE },
    ]);
  });
});

describe("the names it adds", () => {
  it("are every one the file lacks, in this dalbo's order", () => {
    // Act
    const todo = migrateTodoOf(listOf(VERSION_1.slice(0, 1)), FOURTH, VERSION_1);

    // Assert
    expect(todo).toMatchObject({ missing: namesOf(VERSION_1.slice(1)) });
  });
});
