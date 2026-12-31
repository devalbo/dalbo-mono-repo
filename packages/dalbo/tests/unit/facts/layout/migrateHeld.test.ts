import { COPYING } from "#tests/helpers/sqlite/kept.ts";
import { NODE_TIMING, scratchFolder } from "dalbo-facts/shared-test";
import { mkdirSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { evoluFolderSchema, type EvoluFolder, evoluUnsynced } from "dalbo-store-evolu";
import { factsGiven } from "#shared-test/opening.ts";
import { backUp } from "#src/facts/layout/backup.ts";
import {
  agentSchema,
  storeFolderSchema,
  TEN_SECONDS,
  repoSchema,
  type SliceId,
  sliceIdSchema,
} from "dalbo-facts";
import { makeSqliteStore, openSqliteStore, type SqliteFile } from "dalbo-store-sqlite";
import { INVENTED_EVOLU, sqliteUpTo } from "#tests/helpers/invented.ts";
import { v1SliceFact } from "#tests/helpers/older/v1Facts.ts";
import { evoluAuthorMade } from "#tests/helpers/storeFiles.ts";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/** Two of cl-rv1's checks on slice-003a2c's `facts migrate`, below the command (V23, V28). */

const AUTHOR = agentSchema.parse("cl-rv1");

/** Version 1's SQLite, all five: these run on version 1's schemas since slice-003a2a. */
const v1Sqlite = () => sqliteUpTo(5);

/** Its first four: what's written to before the fifth is added. */
const FOURTH = sqliteUpTo(4);

const written = async (file: SqliteFile, slice: SliceId): Promise<void> => {
  const store = openSqliteStore(FOURTH, file, AUTHOR, TEN_SECONDS, NODE_TIMING);
  await store.write([v1SliceFact({ slice })]);
  await store[Symbol.asyncDispose]();
};
const slicesIn = async (
  file: SqliteFile,
  sqlite: ReturnType<typeof sqliteUpTo>,
): Promise<readonly SliceId[]> => {
  const store = openSqliteStore(sqlite, file, null, TEN_SECONDS, NODE_TIMING);
  const facts = await store.list("slice");
  await store[Symbol.asyncDispose]();
  return facts.map((fact) => fact.slice).toSorted();
};
/** The folder's databases' bytes, each `-wal` with them. */
const bytesIn = (folder: EvoluFolder) =>
  readdirSync(folder)
    .filter((name) => name.includes(".db"))
    .reduce((sum, name) => sum + statSync(join(folder, name)).size, 0);

describe("facts migrate, between its steps (Design 2)", () => {
  it("keeps a write made after the copy and before the migrations, in the store alone (V28)", async () => {
    // Arrange
    const place = scratchFolder();
    const file = sqliteIn(place.folder);
    makeSqliteStore(FOURTH, file, TEN_SECONDS, NODE_TIMING);
    await written(file, sliceIdSchema.parse("slice-001"));
    const backup = await backUp(
      storeFolderSchema.parse(place.folder),
      { repo: repoSchema.parse("dalbo-mono-repo"), id: null, store: "sqlite" },
      Date.UTC(2026, 11, 13),
      COPYING,
    );
    await written(file, sliceIdSchema.parse("slice-002"));

    // Act
    makeSqliteStore(v1Sqlite(), file, TEN_SECONDS, NODE_TIMING);

    // Assert
    await expect(slicesIn(file, v1Sqlite())).resolves.toStrictEqual(["slice-001", "slice-002"]);
    await expect(slicesIn(sqliteIn(backup), FOURTH)).resolves.toStrictEqual(["slice-001"]);
  });

  it("makes a new fact's table in an author's Evolu, its files grown, seen without opening it (V23)", async () => {
    // Arrange
    const place = scratchFolder();
    const evolu = evoluFolderSchema.parse(join(place.folder, "dalbo-db-evolu"));
    mkdirSync(evolu);
    await evoluAuthorMade(evolu, AUTHOR);
    const before = bytesIn(evolu);

    // Act
    const keeping = evoluUnsynced(INVENTED_EVOLU, factsGiven({}));
    await keeping(storeFolderSchema.parse(place.folder)).broughtUp();

    // Assert
    expect(bytesIn(evolu)).toBeGreaterThan(before);
  });
});
