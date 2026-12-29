import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DALBO_SQLITE, knownMigrations, migrationsFolderSchema } from "dalbo-store-sqlite";
import { tempFolder } from "dalbo-vitest-preset";
import { LISTS } from "#tests/helpers/listed.ts";
import { describe, expect, it } from "vitest";

describe("this dalbo's migrations", () => {
  it("are version 1's five, the sixth, the seventh and the eighth, by name and hash, as drizzle reads them", () => {
    // Act, Assert
    expect(knownMigrations(DALBO_SQLITE.migrations)).toStrictEqual(LISTS.own);
  });

  it("are the folders alone, whatever file is beside them", () => {
    // Arrange
    const folder = tempFolder("dalbo-migrations-");
    mkdirSync(join(folder, "20261206171733_facts"));
    writeFileSync(join(folder, "20261206171733_facts", "migration.sql"), "");
    writeFileSync(join(folder, "README.md"), "");

    // Act
    const known = knownMigrations(migrationsFolderSchema.parse(folder));

    // Assert
    expect(known.map(({ name }) => name)).toStrictEqual(["20261206171733_facts"]);
  });
});
