import { describe, expect, it } from "vitest";
import { evoluFileSchema } from "../../../../src/facts/evoluReader.ts";
import { evoluFolderSchema } from "../../../../src/facts/evoluStore.ts";
import { relayFolderSchema } from "../../../../src/facts/relayAddress.ts";
import { sqliteFileSchema } from "../../../../src/facts/sqliteStore.ts";
import { STORE_TYPES, storeTypeSchema } from "../../../../src/facts/storeWhere.ts";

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
    expect(Object.values(paths).filter((path) => schema.safeParse(path).success)).toEqual([own]);
  });

  it("takes SQLite's :memory: as a SqliteFile, for tests", () => {
    expect(sqliteFileSchema.safeParse(":memory:").success).toBe(true);
  });
});

describe("the store types (slice-022b, B2)", () => {
  it("are the four, the JSON store's named jsonl-fs", () => {
    expect(STORE_TYPES).toEqual(["sqlite", "evolu", "jsonl-fs", "parity"]);
  });

  it("refuse json, the JSON store's old name", () => {
    expect(storeTypeSchema.safeParse("jsonl-fs").success).toBe(true);
    expect(storeTypeSchema.safeParse("json").success).toBe(false);
  });
});
