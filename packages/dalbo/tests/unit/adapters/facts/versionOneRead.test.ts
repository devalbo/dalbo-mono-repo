import { mkdirSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { agentSchema, STORE_FILES } from "dalbo-facts";
import { type EvoluFolder, evoluFolderSchema } from "dalbo-store-evolu";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { V1_EVOLU } from "#src/adapters/node/kept/evoluIn.ts";
import { VERSION_ONE } from "#src/facts/migrating/readOld.ts";
import { evoluAuthorMade } from "#tests/helpers/storeFiles.ts";
import { freshFolder, realFacts } from "./given.ts";

/** How long each author's database is: with a table more, it's longer. */
const databaseSizes = (folder: EvoluFolder) =>
  readdirSync(folder)
    .filter((name) => name.endsWith(".db"))
    .map((name) => statSync(join(folder, name)).size);

describe("version 1's Evolu, read and not changed (slice-062b, Design 7)", () => {
  it("is opened with the tables of version 1's kinds, and no other", () => {
    // Arrange
    const kinds = Object.keys(VERSION_ONE.facts).toSorted();

    // Act
    const tables = Object.keys(V1_EVOLU.tables).toSorted();

    // Assert
    expect(tables).toStrictEqual(kinds);
  });

  it(
    "gains no table as it's read, made by another process",
    { timeout: PROGRAM_LIMIT_MS },
    async () => {
      // Arrange
      const folder = freshFolder();
      const evolu = evoluFolderSchema.parse(join(folder, STORE_FILES.evolu));
      mkdirSync(evolu, { recursive: true });
      await evoluAuthorMade(evolu, agentSchema.parse("cl-rv1"));
      const before = databaseSizes(evolu);

      // Act
      const old = await realFacts().readOld(folder, "evolu");

      // Assert
      expect(old.slice).toHaveLength(1);
      expect(databaseSizes(evolu)).toStrictEqual(before);
    },
  );
});
