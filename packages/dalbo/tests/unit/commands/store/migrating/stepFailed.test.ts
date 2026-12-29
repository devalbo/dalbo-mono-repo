import { type ShownWords, shownWords } from "dalbo-brands";
import { agentSchema, filePathSchema } from "dalbo-facts";
import { StoreUnreadableError, type Unreadable } from "dalbo-store-interface";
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
