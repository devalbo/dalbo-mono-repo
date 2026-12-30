import { shownWords } from "dalbo-brands";
import { filePathSchema, JSONL_FS } from "dalbo-facts";
import { LineUnreadableError } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { backupOf, MADE_AT } from "#tests/helpers/fakeFolder/fakeBackups.ts";
import { EVOLU_OLDER, SQLITE_OLDER } from "#tests/unit/commands/store/migrating/storesBehind.ts";
import { EVOLU, SQLITE, withRows } from "./leftThere.ts";
import { refusedBy } from "./ranOver.ts";

/** A run of `facts migrate` over every store that fails partway (slice-062h, Design 3). */

/** A log's line that can't be read. */
const UNREADABLE = new LineUnreadableError(
  { store: JSONL_FS, root: filePathSchema.parse("/repo/docs/record") },
  { log: shownWords("days/2026-12-30.log.jsonl"), line: 3 },
  shownWords("no such kind"),
);

const unread = () => Promise.reject(UNREADABLE);

describe("a step that fails", () => {
  it("is named, and nothing was lost once what they're brought to is kept", async () => {
    // Act
    const { layout, said } = await refusedBy(SQLITE_OLDER, { migrateFails: "backUp" });

    // Assert
    expect(said).toStrictEqual({
      code: "MIGRATE_FAILED",
      message:
        "backing up: no space left\nnothing was lost: run it again, and it goes on from there",
    });
    expect(layout.migrated).toStrictEqual(["kept what each is brought to"]);
    expect(layout.written).toStrictEqual([]);
  });

  it.each([
    { fails: SQLITE, seen: SQLITE_OLDER, step: "sqlite's migrations: no such table: slice" },
    { fails: EVOLU, seen: EVOLU_OLDER, step: "evolu, for cl-albo1: database is locked" },
  ])("names $fails, and the backup of it as it was", async ({ fails, seen, step }) => {
    // Act
    const { layout, said } = await refusedBy(seen, { migrateFails: fails });

    // Assert
    expect(said).toStrictEqual({
      code: "MIGRATE_FAILED",
      message: `${step}\nnothing was lost: run it again; as it was before: ${backupOf(fails, MADE_AT)}`,
    });
    expect(layout.written).toStrictEqual([]);
  });
});

describe("what's left where one fails", () => {
  it("leaves what was kept where the last version can't be written", async () => {
    // Act
    const { layout, said } = await refusedBy(SQLITE_OLDER, { migrateFails: "writeConfig" });

    // Assert
    expect(said.message).toMatch(/^the config: /u);
    expect(layout.migrated.at(-1)).toBe("brought up sqlite");
  });

  it("says that nothing was changed where a store's rows can't be read", async () => {
    // Act
    const { layout, said } = await refusedBy(SQLITE_OLDER, {
      toMigrate: withRows(() => Promise.reject(new Error("no such column"))),
    });

    // Assert
    expect(said).toStrictEqual({
      code: "MIGRATE_FAILED",
      message: "sqlite's migrations: no such column\nnothing was changed: run it again",
    });
    expect(layout.migrated).toStrictEqual([]);
  });
});

describe("a log's line that can't be read", () => {
  it("names the log and the line where one's row can't be read", async () => {
    // Act
    const { said } = await refusedBy(SQLITE_OLDER, {
      toMigrate: withRows(unread),
    });

    // Assert
    expect(said.code).toBe("MIGRATE_ROW_INVALID");
  });

  it("says to run it again, where the line can't be read once it has begun", async () => {
    // Arrange
    const stores = withRows(() => Promise.resolve([]));

    // Act
    const { said } = await refusedBy(SQLITE_OLDER, {
      toMigrate: (asked) =>
        stores(asked).map((each) => ({ ...each, keeping: { ...each.keeping, broughtUp: unread } })),
    });

    // Assert
    expect(said.code).toBe("MIGRATE_FAILED");
    expect(said.message).toMatch(/nothing was lost: run it again/u);
  });
});
