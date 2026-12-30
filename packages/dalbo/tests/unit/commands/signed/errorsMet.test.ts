import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";

/**
 * Every error a store may throw, and whether a command's write can meet it (slice-062e, Validation). Each that can was given to `main`'s dalbo and to
 * this slice's, at every store that throws it, and they said the same. A new one fails here till it's put in one of the two, and what a write says of it looked at.
 */

const PACKAGES = join(import.meta.dirname, "../../../../../../packages");
const THROWERS: readonly FilePath[] = [
  "facts/src",
  "store-interface/src",
  "store-sqlite/src",
  "store-json/src",
  "store-evolu/src",
  "store-combined/src",
].map((folder) => filePathSchema.parse(folder));

/** What a write says of these is its store's to answer: `writeFailed`, or a refusal every command meets the same way. */
const MET = [
  "CommitFailed",
  "EvoluRefusedError",
  "JsonRefusedError",
  "LabelRefused",
  "LineUnreadableError",
  "RelaySyncSlowError",
  "RowRefusedError",
  "SecretCutShortError",
  "StoreListDiffersError",
  "StoreLocked",
  "StoreParityError",
  "StoreUndoFailedError",
  "StoreUnreadableError",
  "StoreUnwritableError",
  "StoreWriteError",
  "ValueUnknown",
  "WorkerStoppedError",
];

/** What no command's write meets, and why. */
const NOT_MET = {
  CopyStoppedError: "stores being made whole, by facts copy",
  PagesAfterStoreError: "two locks asked for the wrong way round: a fault in the code",
  StoreNeverStillError: "a store being copied for a backup, by facts migrate",
  VersionOneRowsHeldError: "a store being brought up, by facts migrate",
};

const errorsIn = (folder: FilePath) => {
  const src = join(PACKAGES, folder);
  return readdirSync(src, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".ts"))
    .flatMap((file) => [
      ...readFileSync(join(src, file), "utf8").matchAll(/^export class (?<name>\w+) extends /gmu),
    ])
    .map((found) => found.groups?.name ?? "");
};

describe("every error a store may throw", () => {
  it("is one that a write can meet, or can't, with why", () => {
    // Act
    const thrown = THROWERS.flatMap((folder) => errorsIn(folder));

    // Assert
    expect(new Set(thrown)).toStrictEqual(new Set([...MET, ...Object.keys(NOT_MET)]));
  });
});
