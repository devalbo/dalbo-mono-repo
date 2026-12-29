import { type ShownWords, shownWords } from "dalbo-brands";
import { agentSchema, filePathSchema, JSONL_FS } from "dalbo-facts";
import { evoluFolderSchema, evoluUnreadable } from "dalbo-store-evolu";
import { LineUnreadableError, type StoreUnreadableError } from "dalbo-store-interface";
import { JSON_ROOT } from "dalbo-store-json/shared-test";
import { describe, expect, it } from "vitest";
import { evoluWhere, fileWhere, writeWhere } from "#src/commands/signed/faultWhere.ts";
import type { Where } from "#src/recording/trouble/storeFault.contract.ts";

/** Where a store's fault was (slice-033d2, Design 1). */

const ME = agentSchema.parse("cl-vk7");
const FOLDER = evoluFolderSchema.parse("/home/me/.local/share/dalbo/0123456789ab/dalbo-db-evolu");
const FULL = new Error("disk full");
type Failed = StoreUnreadableError["failed"];
const evolus = (failed: Failed) => evoluUnreadable(FOLDER, failed, FULL);
const LOG = shownWords("store/slices/slice-001/slice.log.jsonl");
/** What the computer says of a file it won't write. */
const refusing = (file: ShownWords) => Object.assign(new Error("EACCES"), { path: file });

describe("where Evolu's fault was", () => {
  it.each<readonly [Failed["is"], Failed, Where]>([
    [
      "database",
      { is: "database", author: ME, files: [] },
      { is: "database", of: ME, making: false },
    ],
    ["making", { is: "making", author: ME }, { is: "database", of: ME, making: true }],
    ["folder", { is: "folder" }, { is: "evolu-folder" }],
  ])("is whose, never which file, for a %s", (_is, failed, where) => {
    // Act, Assert
    expect(evoluWhere(evolus(failed))).toStrictEqual(where);
  });
});

/** An error of ours, thrown by what a store threw. */
const caused = (cause: Error) => new Error("it failed", { cause });
const GONE_BAD = new LineUnreadableError(
  filePathSchema.parse(JSON_ROOT),
  { log: LOG, line: 1 },
  shownWords("no line"),
);
const IN_STORE = refusing(shownWords(`/Users/me/repo/records/${LOG}`));

describe("where a write was refused", () => {
  it.each<readonly [ShownWords, Error, Parameters<typeof writeWhere>[1], Where | null]>([
    [shownWords("SQLite's, nobody's"), FULL, "sqlite", { is: "database", of: null, making: false }],
    [shownWords("the writer's own"), FULL, "evolu", { is: "database", of: ME, making: false }],
    [
      shownWords("Evolu's own word for it"),
      caused(evolus({ is: "making", author: ME })),
      "evolu",
      { is: "database", of: ME, making: true },
    ],
    [shownWords("the log that's none"), caused(GONE_BAD), JSONL_FS, { is: "file", file: LOG }],
    [
      shownWords("the log the computer named, by its place in the store"),
      caused(caused(IN_STORE)),
      JSONL_FS,
      { is: "file", file: LOG },
    ],
    [shownWords("a file elsewhere"), refusing(shownWords("/Users/me/x")), JSONL_FS, null],
    [shownWords("one with no file named"), FULL, JSONL_FS, null],
  ])("is %s", (_what, thrown, store, where) => {
    // Act, Assert
    expect(writeWhere(thrown, store, ME)).toStrictEqual(where);
  });

  it("is never a path of the computer's", () => {
    // Act, Assert
    expect(fileWhere(shownWords("/Users/me/x"))).toBeNull();
  });
});
