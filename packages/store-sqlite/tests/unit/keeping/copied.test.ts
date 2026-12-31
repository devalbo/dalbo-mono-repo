import { DALBO_SQLITE, openSqliteStore, type SqliteFile } from "dalbo-store-sqlite";
import { chmodSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { agentSchema, storeFolderSchema, TEN_SECONDS } from "dalbo-facts";
import { NODE_TIMING, sliceAddedFact } from "dalbo-facts/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { sqliteCopied } from "#src/keeping/copied.ts";
import { fileIn, madeFile } from "#tests/helpers/madeFile.ts";

/** What a backup of SQLite's file is made by (slice-062a). */

const BUILDER = agentSchema.parse("cl-rv1");

const opened = (file: SqliteFile) =>
  openSqliteStore(DALBO_SQLITE, file, BUILDER, TEN_SECONDS, NODE_TIMING);

describe("SQLite's file copied", () => {
  it(
    "is whole with the store still open, a quote in its folder's name, and has its permissions",
    { tags: ["test-id:U-SQLITE-COPIED-01", "guarantee:store/copied-whole"] },
    async () => {
      // Arrange
      const file = madeFile();
      chmodSync(file, 0o600);
      await using store = opened(file);
      await store.write([sliceAddedFact({})]);
      const folder = join(tempFolder("dalbo-copy-"), "it's a copy");
      mkdirSync(folder);

      // Act
      await sqliteCopied(file, storeFolderSchema.parse(folder), {
        lockWait: TEN_SECONDS,
        timing: NODE_TIMING,
      });

      // Assert
      const copy = fileIn(storeFolderSchema.parse(folder));
      expect(statSync(copy).mode % 0o1000).toBe(0o600);
      await using copied = opened(copy);
      const rows = await store.list("sliceAdded");
      await expect(copied.list("sliceAdded")).resolves.toStrictEqual(rows);
    },
  );
});
