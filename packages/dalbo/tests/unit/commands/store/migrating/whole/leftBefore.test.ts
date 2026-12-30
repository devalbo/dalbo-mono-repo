import { shownWords } from "dalbo-brands";
import { filePathSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { leftBefore } from "#src/commands/store/migrating/whole/leftBefore.ts";
import type { RewriteLeft } from "#src/facts/migrating/rewriteKept.ts";
import { OLD_MESSAGES, REWRITER } from "#tests/helpers/older/oldMessages.ts";
import { dataOf, errorOf, plainError } from "#tests/helpers/plainError.ts";
import { JSON_OLDER, SQLITE_OLDER } from "#tests/unit/commands/store/migrating/storesBehind.ts";
import { BACKUP, EVOLU, FOURTH, KEPT, keptTo, LAST, PAST, SQLITE, withRows } from "./leftThere.ts";
import { underOf } from "./underOf.ts";

/** What runs that stopped have left for the next (slice-062h, Design 3). */

describe("what a run finds of runs that stopped", () => {
  it.each([
    { older: "SQLite", seen: SQLITE_OLDER },
    { older: "the JSON store", seen: JSON_OLDER },
  ])("is nothing where none did, $older older, and the labels are by who runs it", async (at) => {
    // Act
    const { result } = await underOf(at.seen, {}, leftBefore);

    // Assert
    expect(dataOf(result)).toMatchObject({
      kept: null,
      before: [],
      rowsFrom: null,
      by: { runner: "cl-vk7" },
    });
  });

  it("is what this dalbo's kept, and the labels are by who began it; no backup is asked for", async () => {
    // Act
    const { result } = await underOf(PAST, { migrateLeft: { is: "left", kept: KEPT } }, leftBefore);

    // Assert
    expect(dataOf(result)).toStrictEqual({
      kept: KEPT,
      before: [],
      rowsFrom: null,
      by: { ...REWRITER, runner: KEPT.runner },
    });
  });
});

describe("what this dalbo's stopped run kept, that isn't gone on with as it was", () => {
  it("is its rows and not its runner, where it was bringing them to another version", async () => {
    // Arrange
    const kept = keptTo(FOURTH);

    // Act
    const { result } = await underOf(
      SQLITE_OLDER,
      { migrateLeft: { is: "left", kept } },
      leftBefore,
    );

    // Assert
    expect(dataOf(result)).toMatchObject({ kept, by: { runner: "cl-vk7" } });
  });

  it("is nothing where the run that kept it had finished", async () => {
    // Arrange
    const to = [{ store: EVOLU, version: LAST }];

    // Act
    const { result } = await underOf(
      SQLITE_OLDER,
      { migrateLeft: { is: "left", kept: { ...KEPT, to } } },
      leftBefore,
    );

    // Assert
    expect(dataOf(result)).toMatchObject({ kept: null, by: { runner: "cl-vk7" } });
  });
});

describe("what a run finds of an older dalbo's that stopped", () => {
  it("is what it kept of each store, and the labels are by who began it", async () => {
    // Arrange
    const rewriteLeft: RewriteLeft = {
      is: "left",
      kept: { ...REWRITER, rows: OLD_MESSAGES },
    };

    // Act
    const { result } = await underOf(PAST, { rewriteLeft }, leftBefore);

    // Assert
    expect(dataOf(result)).toStrictEqual({
      kept: null,
      before: [
        { store: SQLITE, rows: OLD_MESSAGES },
        { store: EVOLU, rows: OLD_MESSAGES },
      ],
      rowsFrom: null,
      by: REWRITER,
    });
  });

  it("is its backup's rows, where it kept nothing else and the file is past its config", async () => {
    // Arrange
    const toMigrate = withRows(() => Promise.resolve(OLD_MESSAGES));

    // Act
    const { result } = await underOf(PAST, { stoppedBackup: BACKUP, toMigrate }, leftBefore);

    // Assert
    expect(dataOf(result)).toMatchObject({
      before: [{ store: SQLITE, rows: OLD_MESSAGES }],
      rowsFrom: BACKUP,
    });
  });
});

describe("what a run can't go on from", () => {
  it("is a backup that's gone: refused, since rows may be missing", async () => {
    // Act
    const { result } = await underOf(PAST, {}, leftBefore);

    // Assert
    expect(plainError(errorOf(result)).message).toMatch(/no backup of that run's is there/u);
  });

  it("is a backup that can't be read", async () => {
    // Arrange
    const toMigrate = withRows(() => Promise.reject(new Error("disk I/O error")));

    // Act
    const { result } = await underOf(PAST, { stoppedBackup: BACKUP, toMigrate }, leftBefore);

    // Assert
    expect(plainError(errorOf(result)).message).toMatch(
      /^the backup a stopped run left: disk I\/O error\nnothing was changed/u,
    );
  });

  it.each(["migrateLeft", "rewriteLeft"])(
    "is a file of its own that's spoilt: %s",
    async (which) => {
      // Arrange
      const file = filePathSchema.parse("/store/kept.json");
      const spoilt = { [which]: { is: "unusable", file, why: shownWords("cut short") } };

      // Act
      const { result } = await underOf(PAST, spoilt, leftBefore);

      // Assert
      expect(plainError(errorOf(result))).toStrictEqual({
        code: "MIGRATE_FAILED",
        message:
          "what a stopped migrate left: /store/kept.json can't be used: cut short\nnothing was changed: it may hold rows that are nowhere else, so keep it, and finish with the dalbo that wrote it",
      });
    },
  );
});
