import { withStoreAdded } from "#tests/helpers/across/storeAdded.ts";
import { describe, expect, it } from "vitest";
import { storeConfigSchema, storeEntrySchema } from "#src/facts/layout/config.ts";
import { type configLineSchema, lineOf, readConfig } from "#src/facts/layout/configRead.ts";
import {
  changed,
  configOf,
  type Held,
  LEFT_OUT,
  rawConfigOf,
  THIS_REPO,
  newest,
} from "#tests/helpers/storeConfigs.ts";
import { JSONL_FS } from "dalbo-facts";
import type { z } from "zod";

/** A config as plain data, right or not. */
type Given = ReturnType<typeof rawConfigOf>;

const read = (data: Given): ReturnType<typeof readConfig> => readConfig(JSON.stringify(data));

const linesOf = (data: Given) => {
  const result = read(data);
  return result.is === "invalid" ? result.lines : [`not invalid: ${result.is}`];
};

const ID_WORDS = "lowercase letters, digits and dashes, a letter first";

const PARITY_NAMES =
  "stores: the parity entry names two or three stores by their ids, one of each type";

/** V16: each mistake, and the line that names it. */
const MISTAKES: readonly (readonly [Given, z.input<typeof configLineSchema>])[] = [
  [changed("sqlite", ["relay"], LEFT_OUT), "relay: missing, and should be an object"],
  [changed("sqlite", ["format"], LEFT_OUT), "format: missing, and should be 1"],
  [changed("sqlite", ["format"], "1"), "format: should be 1"],
  [changed("sqlite", ["extra"], 1), "the file: extra isn't a field here"],
  [changed("sqlite", ["stores", 0, "extra"], 1), "stores[0]: extra isn't a field here"],
  [changed("sqlite", ["stores", 0, "id"], "Main"), `stores[0].id: ${ID_WORDS}`],
  [changed("sqlite", ["stores", 0, "id"], "my store"), `stores[0].id: ${ID_WORDS}`],
  [changed("sqlite", ["stores", 0, "id"], "1st"), `stores[0].id: ${ID_WORDS}`],
  [
    changed("sqlite", ["stores", 0, "config", "file"], "../x/dalbo-db.sqlite"),
    'stores[0].config.file: should be "dalbo-db.sqlite"',
  ],
  [
    changed("evolu", ["stores", 0, "config", "folder"], "evolu"),
    'stores[0].config.folder: should be "dalbo-db-evolu"',
  ],
  [
    changed("sqlite", ["repo", "id"], "a5e9d78"),
    "repo.id: a repo id is the first 12 hex digits of its first commit",
  ],
  [changed("sqlite", ["stores", 0, "version"], null), "stores[0].version: should be an object"],
  [
    changed("sqlite", ["stores", 0, "type"], 3),
    "stores[0].type: should be one of sqlite, evolu, jsonl-fs, parity",
  ],
  [changed("sqlite", ["stores"], 5), "stores: should be an array"],
  [changed("sqlite", ["repo", "name"], 5), "repo.name: should be a string"],
  [changed("sqlite", ["stores"], []), "stores: one store at least: there's no store"],
  [changed("parity", ["stores", 1, "id"], "sqlite"), "stores: an id is given once: sqlite"],
  [
    changed(JSONL_FS, ["stores", 0, "config", "root"], "docs/dalbo/system-of-record"),
    "stores[0].config.root: an absolute path, as /…/docs/dalbo/system-of-record",
  ],
  [
    changed(JSONL_FS, ["stores", 0, "config"], {}),
    "stores[0].config.root: missing, and should be a string",
  ],
  [changed("trio", ["stores", 3, "config", "stores"], ["sqlite", "evolu", "sqlite"]), PARITY_NAMES],
  [changed("trio", ["stores", 3, "config", "stores"], ["sqlite"]), PARITY_NAMES],
  [changed("trio", ["stores", 3, "config", "stores"], ["sqlite", "parity"]), PARITY_NAMES],
  [
    changed("sqlite", ["stores", 1], {
      ...configOf("sqlite", THIS_REPO, newest).stores[0],
      id: "again",
    }),
    "stores: one entry of each type at most: sqlite",
  ],
  [changed("parity", ["stores", 2, "config", "stores"], ["sqlite", "nowhere"]), PARITY_NAMES],
];

const EVERY_HELD: readonly Held[] = ["sqlite", "evolu", JSONL_FS, "parity", "trio"];

describe("a store's config, read (slice-003a2c, Design 1)", () => {
  it("takes the design's example, one store of each kind, and a repo of null", () => {
    // Act, Assert
    for (const stores of EVERY_HELD) {
      expect(read(configOf(stores, THIS_REPO, newest))).toStrictEqual({
        is: "read",
        config: configOf(stores, THIS_REPO, newest),
        repoId: "a5e9d7879587",
      });
    }
    expect(read(configOf("sqlite", null, newest))).toMatchObject({ is: "read", repoId: null });
  });

  it("says when there's none, and what isn't a config", () => {
    // Act, Assert
    expect(readConfig(null)).toStrictEqual({ is: "none" });
    expect(readConfig("")).toMatchObject({ lines: ["the file: empty"] });
    expect(readConfig("{")).toMatchObject({ lines: ["the file: isn't JSON"] });
    expect(readConfig("[]")).toMatchObject({ lines: ["the file: should be an object"] });
  });

  it.each(MISTAKES)("names the field and what it should be: %#", (data, line) => {
    // Act, Assert
    expect(linesOf(data)).toContain(line);
    for (const each of linesOf(data)) expect(each).not.toMatch(/Invalid|expected|received/u);
  });

  it("refuses two stores with no parity entry (cl-rp1's M)", () => {
    // Arrange
    const pair = configOf("parity", THIS_REPO, newest);

    // Act, Assert
    expect(linesOf({ ...pair, stores: pair.stores.slice(0, 2) })).toStrictEqual([
      "stores: two stores or three only with a parity entry",
    ]);
  });

  it("is what the schema parses: a config written reads back the same", () => {
    // Arrange
    const config = configOf("parity", THIS_REPO, newest);
    const text = JSON.stringify(config);

    // Act, Assert
    expect(storeConfigSchema.parse(JSON.parse(text))).toStrictEqual(config);
  });
});

describe("the trio's config (slice-003a3, Design 5)", () => {
  it("refuses three stores with no parity entry (slice-003a3, Design 5)", () => {
    // Arrange
    const trio = configOf("trio", THIS_REPO, newest);

    // Act, Assert
    expect(linesOf({ ...trio, stores: trio.stores.slice(0, 3) })).toStrictEqual([
      "stores: two stores or three only with a parity entry",
    ]);
  });

  it("takes a parity entry over any two of the three, the third not there (slice-003a3, cl-rp1's 3)", () => {
    // Arrange
    const trio = configOf("trio", THIS_REPO, newest);

    // Act, Assert
    for (const two of [
      ["sqlite", JSONL_FS],
      ["evolu", JSONL_FS],
      ["sqlite", "evolu"],
    ]) {
      const parity = { ...trio.stores[3], config: { stores: two } };
      const held = trio.stores.slice(0, 3);
      const stores = [...held.filter(({ id }) => two.some((each) => each === id)), parity];
      expect(read({ ...trio, stores }).is).toBe("read");
      // a store there and left out would take no write and never be compared
      const out = held.find(({ id }) => !two.some((each) => each === id))?.id;
      expect(linesOf({ ...trio, stores: [...held, parity] })).toStrictEqual([
        `stores: the parity entry names every store there is: not ${String(out)}`,
      ]);
    }
  });
});

describe("a newer dalbo's, and another repo's (V17; cl-rp1's J)", () => {
  it("reads a newer dalbo's as that, not as a mistake", () => {
    // Act, Assert
    expect(read({ ...rawConfigOf("sqlite"), format: 2, more: true })).toStrictEqual({
      is: "newer",
      what: { format: 2 },
      repoId: "a5e9d7879587",
    });
    expect(read(changed("sqlite", ["stores", 0, "type"], "postgres"))).toMatchObject({
      is: "newer",
      what: { storeType: "postgres" },
    });
  });

  it("says the repo id it found, whatever else is wrong", () => {
    // Arrange
    const other = changed("sqlite", ["repo", "id"], "ffffffffffff");

    // Act, Assert
    expect(read({ ...other, format: 2 })).toMatchObject({ repoId: "ffffffffffff" });
    expect(read({ ...other, extra: 1 })).toMatchObject({ is: "invalid", repoId: "ffffffffffff" });
    expect(read(changed("sqlite", ["repo"], 7))).toMatchObject({ repoId: null });
  });
});

describe("a mistake the schema can't make, in general words", () => {
  it("never says zod's", () => {
    // Arrange
    const issue = { path: ["stores"], message: "Too big", input: [] };

    // Act, Assert
    expect(lineOf({})({ ...issue, code: "too_big", maximum: 1, origin: "array" })).toBe(
      "stores: isn't what a store's config holds",
    );
  });

  it("reads a path below what isn't an object as missing", () => {
    // Arrange
    const issue: Parameters<ReturnType<typeof lineOf>>[0] = {
      code: "invalid_type",
      expected: "object",
      message: "",
      input: null,
      path: ["repo", "id"],
    };

    // Act, Assert
    for (const data of [5, null]) {
      expect(lineOf(data)(issue)).toBe("repo.id: missing, and should be an object");
    }
  });
});

const JSON_ENTRY = storeEntrySchema.parse(configOf(JSONL_FS, THIS_REPO, newest).stores[0]);

describe("a store added to a config (slice-003a3, Design 6 and 11)", () => {
  it("adds the JSON store to the pair, its id into the parity entry's list", () => {
    // Act, Assert
    expect(withStoreAdded(configOf("parity", THIS_REPO, newest), JSON_ENTRY)).toStrictEqual(
      configOf("trio", THIS_REPO, newest),
    );
  });

  it("makes a parity entry over a store alone and the one added", () => {
    // Act
    const added = withStoreAdded(configOf("sqlite", THIS_REPO, newest), JSON_ENTRY);

    // Assert
    expect(added.stores.map(({ id }) => id)).toStrictEqual(["sqlite", JSONL_FS, "parity"]);
    expect(added.stores.at(-1)).toStrictEqual({
      id: "parity",
      type: "parity",
      config: { stores: ["sqlite", JSONL_FS] },
    });
  });

  it("is refused by the schema, as a person's edit is, when the store is there already", () => {
    // Act, Assert
    expect(() => withStoreAdded(configOf("trio", THIS_REPO, newest), JSON_ENTRY)).toThrow(
      /an id is given once: jsonl-fs/u,
    );
  });
});

describe("the JSON store's old type, json (slice-022b, B3)", () => {
  it("is refused as a mistake, naming the type it's become, not read as a newer dalbo's", () => {
    // Act, Assert
    expect(
      readConfig(JSON.stringify(changed("trio", ["stores", 2, "type"], "json"))),
    ).toStrictEqual({
      is: "invalid",
      lines: ['stores[2].type: should be "jsonl-fs": "json" is the JSON store\'s old name'],
      repoId: "a5e9d7879587",
    });
  });

  it("says each entry of it, and only those", () => {
    // Arrange
    const both = JSON.stringify(configOf("trio", THIS_REPO, newest))
      .replace('"type":"sqlite"', '"type":"json"')
      .replace('"type":"jsonl-fs"', '"type":"json"');

    // Act, Assert
    expect(readConfig(both)).toMatchObject({
      lines: [
        'stores[0].type: should be "jsonl-fs": "json" is the JSON store\'s old name',
        'stores[2].type: should be "jsonl-fs": "json" is the JSON store\'s old name',
      ],
    });
  });

  it("leaves a type no dalbo has known to be a newer dalbo's", () => {
    // Act, Assert
    expect(
      readConfig(JSON.stringify(changed("trio", ["stores", 2, "type"], "jsonl"))),
    ).toMatchObject({
      is: "newer",
      what: { storeType: "jsonl" },
    });
  });
});
