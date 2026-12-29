import { relayFolderSchema, STORE_TYPES, storeTypeSchema } from "dalbo-facts";
import { evoluFileSchema, evoluFolderSchema } from "dalbo-store-evolu";
import { sqliteFileSchema } from "dalbo-store-sqlite";
import { describe, expect, it } from "vitest";

// Evolu's databases are SQLite files too, so each path's brand takes its own store's name alone.
describe("dalbo's SQLite file and Evolu's, told apart by name (slice-003a1)", () => {
  const store = "/home/me/.local/share/dalbo/a5e9d7879587";
  const paths = {
    sqlite: `${store}/dalbo-db.sqlite`,
    evoluFolder: `${store}/dalbo-db-evolu`,
    evoluFile: `${store}/dalbo-db-evolu/dalbo-db-cl-vk7-9R2QbTvk4Fi8KlQLLP_DAQ.db`,
    relayFolder: `${store}/dalbo-db-relay`,
    relayFile: `${store}/dalbo-db-relay/dalbo-db-relay.db`,
    archive: `${store}/facts.sqlite`,
  };

  it.each([
    ["SqliteFile", sqliteFileSchema, paths.sqlite],
    ["EvoluFolder", evoluFolderSchema, paths.evoluFolder],
    ["EvoluFile", evoluFileSchema, paths.evoluFile],
    ["RelayFolder", relayFolderSchema, paths.relayFolder],
  ])("a %s is its own path, and none of the others", (_brand, schema, own) => {
    // Act
    const taken = Object.values(paths).filter((path) => schema.safeParse(path).success);

    // Assert
    expect(taken).toStrictEqual([own]);
  });

  it("takes SQLite's :memory: as a SqliteFile, for tests", () => {
    // Act
    const { success } = sqliteFileSchema.safeParse(":memory:");

    // Assert
    expect(success).toBe(true);
  });
});

describe("the store types (slice-022b, B2)", () => {
  it("are the four, the JSON store's named jsonl-fs", () => {
    // Assert
    expect(STORE_TYPES).toStrictEqual(["sqlite", "evolu", "jsonl-fs", "parity"]);
  });

  it.each([
    ["jsonl-fs", true],
    ["json", false],
  ])("take %s: %s, json being the JSON store's old name", (name, taken) => {
    // Act
    const { success } = storeTypeSchema.safeParse(name);

    // Assert
    expect(success).toBe(taken);
  });
});
