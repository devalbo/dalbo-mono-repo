import { describe, expect, it } from "vitest";
import { evoluFileSchema } from "../../../src/facts/evoluReader.ts";
import { evoluFolderSchema } from "../../../src/facts/evoluStore.ts";
import { relayAddressSchema, relayFolderSchema } from "../../../src/facts/relayAddress.ts";
import { sqliteFileSchema } from "../../../src/facts/sqliteStore.ts";
import {
  repoIdSchema,
  sharedBaseOf,
  STORE_FILES,
  STORE_TYPES,
  storeTypeSchema,
  storeWhereSchema,
} from "../../../src/facts/storeWhere.ts";
import { filePathSchema } from "../../../src/facts/basics/paths.ts";
import { RELAY_WITH_LOGIN, wsAt } from "../../helpers/parts.ts";

/** What's said of an address refused; undefined of one taken. */
const said = (address: string) =>
  relayAddressSchema.safeParse(address).error?.issues.map(({ message }) => message);

describe("where a relay is (slice-012b, Design 10)", () => {
  it("is an address as the URL standard writes it, one written otherwise told how", () => {
    expect(said(wsAt("localhost:4398/"))).toBeUndefined();
    expect(said(wsAt("localhost:4398"))).toEqual([
      `give it as the URL standard writes it: ${wsAt("localhost:4398/")}`,
    ]);
  });

  it("isn't one that's no URL, or has a login, a fragment or port 0, the login never said back", () => {
    expect(said("localhost")).toEqual(["a relay's address is a ws:// or wss:// URL"]);
    for (const refused of [RELAY_WITH_LOGIN, wsAt("localhost:9/#a"), wsAt("localhost:0/")]) {
      expect(said(refused)).toEqual([
        "a relay's address has no user, password or fragment, nor port 0",
      ]);
    }
  });
});

describe("where a store is", () => {
  it("names a repo by the first 12 hex digits of its first commit", () => {
    expect(repoIdSchema.safeParse("a5e9d7879587").success).toBe(true);
    expect(repoIdSchema.safeParse("a5e9d78").success).toBe(false);
    expect(repoIdSchema.safeParse("A5E9D7879587").success).toBe(false);
  });

  it("reads a folder and a repo id, or none under TEST_DALBO_STORE_DIR", () => {
    const where = { folder: "/home/me/.local/share/dalbo/a5e9d7879587", repoId: "a5e9d7879587" };
    expect(storeWhereSchema.parse(where)).toEqual(where);
    expect(storeWhereSchema.safeParse({ ...where, repoId: null }).success).toBe(true);
    // which store is the config's to say, by DALBO_STORE's id (slice-003a3, part 4)
    expect(storeWhereSchema.safeParse({ ...where, kind: "sqlite" }).success).toBe(false);
  });

  it("is under the home's .local/share/dalbo, its last slash or none", () => {
    for (const home of ["/home/me", "/home/me/"]) {
      expect(sharedBaseOf(filePathSchema.parse(home))).toBe("/home/me/.local/share/dalbo");
    }
  });

  it("keeps each store under a name based on dalbo's, the folder's own as dalbo-store", () => {
    expect(Object.values(STORE_FILES).filter((name) => !/^dalbo-(db|store)\b/u.test(name))).toEqual(
      [],
    );
  });
});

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
