import { type ShownWords, shownWords } from "dalbo-brands";
import { agentSchema, filePathSchema, lockWaitMsSchema } from "dalbo-facts";
import { StoreNeverStillError, StoreUnreadableError, type Unreadable } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { tried } from "#src/commands/store/migrating/broughtUpBy.ts";
import { plainResult } from "#tests/helpers/plainError.ts";

/** What a step of `facts migrate` that failed is said to be, where a store's own part of it did (slice-062b). */

const FOLDER = filePathSchema.parse("/store/dalbo-db-evolu");
const AUTHOR = agentSchema.parse("cl-albo1");
const STEP = shownWords("evolu's databases");
const THEIRS = shownWords("evolu, for cl-albo1");

describe("a step of facts migrate where what of Evolu's failed is told", () => {
  it.each<[said: ShownWords, failed: Unreadable["failed"]]>([
    [THEIRS, { is: "database", author: AUTHOR, files: [] }],
    [THEIRS, { is: "secret", author: AUTHOR, file: FOLDER }],
    [STEP, { is: "secret", author: null, file: FOLDER }],
    [STEP, { is: "folder" }],
  ])("is %s: %o", async (said, failed) => {
    // Arrange
    const which: Unreadable = { store: "evolu", folder: FOLDER, failed, errcode: null };
    const thrown = new StoreUnreadableError(which, shownWords("it can't be read"));

    // Act
    const result = await tried(STEP, null, () => Promise.reject(thrown));

    // Assert
    expect(plainResult(result)).toStrictEqual({
      success: false,
      error: {
        code: "MIGRATE_FAILED",
        message: `${said}: it can't be read\nnothing was changed: run it again`,
      },
    });
  });
});

describe("a backup that never held still (slice-062b, Design 8)", () => {
  it("is refused naming whose database it was, nothing migrated", async () => {
    // Arrange
    const waitMs = lockWaitMsSchema.parse(10_000);
    const never = new StoreNeverStillError({ store: "evolu", of: AUTHOR, waitMs });

    // Act
    const result = await tried("backing up", null, () => Promise.reject(never));

    // Assert
    expect(plainResult(result)).toStrictEqual({
      success: false,
      error: {
        code: "MIGRATE_FAILED",
        message:
          "backing up: cl-albo1's database in the evolu store was being written each time it was copied, for 10000 ms\nnothing was changed: run it again",
      },
    });
  });
});
