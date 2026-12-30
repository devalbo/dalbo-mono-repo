import { shownWords } from "dalbo-brands";
import { agentSchema, filePathSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import {
  evoluWhere,
  fileWhere,
  inStoreSchema,
  type StoreUnreadableError,
  type Where,
  whereSchema,
} from "dalbo-store-interface";

/** What a report may say of where a fault was (slice-033d2, Design 1): whose, or which file, and never a path of the computer's. */

type File = Parameters<typeof inStoreSchema.safeParse>[0];
type Failed = StoreUnreadableError["failed"];

const ME = agentSchema.parse("cl-vk7");
const SECRET = filePathSchema.parse("/stores/a/dalbo-db-evolu/group.secret");
const EVOLUS: File = "dalbo-db-evolu/dalbo-db-devalbo-mGM-VvyUlLUAt6uIUfmajw.db";

describe("a file, by its place in the store's folder", () => {
  it.each<File>(["store/slices.jsonl", "dalbo-db.sqlite", "store/a..b.jsonl"])("is %s", (file) => {
    // Act, Assert
    expect(inStoreSchema.safeParse(file).success).toBe(true);
  });

  it.each<File>([
    "/Users/someone/x.db",
    "~/x",
    String.raw`C:\x`,
    String.raw`\\there\x`,
    "../x",
    "store/../../x",
    String.raw`store\..\x`,
    EVOLUS,
  ])("is never %s", (file) => {
    // Act, Assert
    expect(inStoreSchema.safeParse(file).success).toBe(false);
    expect(whereSchema.safeParse({ is: "file", file }).success).toBe(false);
  });
});

describe("what failed of a store with each author's rows apart", () => {
  it.each<readonly [Failed["is"], Failed, Where]>([
    [
      "database",
      { is: "database", author: ME, files: [] },
      { is: "database", of: ME, making: false },
    ],
    ["making", { is: "making", author: ME }, { is: "database", of: ME, making: true }],
    ["secret", { is: "secret", author: null, file: SECRET }, { is: "secret", of: null }],
    ["folder", { is: "folder" }, { is: "evolu-folder" }],
  ])("is whose, never which file, for a %s", (_is, failed, where) => {
    // Act, Assert
    expect(evoluWhere({ failed })).toStrictEqual(where);
  });
});

describe("a file as a fault's place", () => {
  it("is never a path of the computer's", () => {
    // Act, Assert
    expect(fileWhere(shownWords("/Users/me/x"))).toBeNull();
    expect(fileWhere(shownWords("store/a.jsonl"))).toStrictEqual({
      is: "file",
      file: "store/a.jsonl",
    });
  });
});
