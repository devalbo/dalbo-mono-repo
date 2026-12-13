import { describe, expect, it } from "vitest";
import { storeConfigSchema } from "../../../../src/facts/layout/config.ts";
import { lineOf, readConfig } from "../../../../src/facts/layout/configRead.ts";
import { changed, configOf, LEFT_OUT, rawConfigOf } from "../../../helpers/storeConfigs.ts";

const read = (data: unknown): ReturnType<typeof readConfig> => readConfig(JSON.stringify(data));

const linesOf = (data: unknown): readonly string[] => {
  const result = read(data);
  return result.is === "invalid" ? result.lines : [`not invalid: ${result.is}`];
};

const ID_WORDS = "lowercase letters, digits and dashes, a letter first";

/** V16: each mistake, and the line that names it. */
const MISTAKES: readonly (readonly [unknown, string])[] = [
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
    "stores[0].type: should be one of sqlite, evolu, parity",
  ],
  [changed("sqlite", ["stores"], 5), "stores: should be an array"],
  [changed("sqlite", ["repo", "name"], 5), "repo.name: should be a string"],
  [
    changed("sqlite", ["stores"], []),
    "stores: one sqlite or evolu entry at least: there's no store",
  ],
  [changed("parity", ["stores", 1, "id"], "sqlite"), "stores: an id is given once: sqlite"],
  [
    changed("sqlite", ["stores", 1], { ...configOf("sqlite").stores[0], id: "again" }),
    "stores: one entry of each type at most: sqlite",
  ],
  [
    changed("parity", ["stores", 2, "config", "stores"], ["sqlite", "nowhere"]),
    "stores: the parity entry names one sqlite and one evolu entry by their ids",
  ],
];

describe("a store's config, read (slice-003a2c, Design 1)", () => {
  it("takes the design's example, one store of each kind, and a repo of null", () => {
    for (const stores of ["sqlite", "evolu", "parity"] as const) {
      expect(read(configOf(stores))).toEqual({
        is: "read",
        config: configOf(stores),
        repoId: "a5e9d7879587",
      });
    }
    expect(read(configOf("sqlite", null))).toMatchObject({ is: "read", repoId: null });
  });

  it("says when there's none, and what isn't a config", () => {
    expect(readConfig(null)).toEqual({ is: "none" });
    expect(readConfig("")).toMatchObject({ lines: ["the file: empty"] });
    expect(readConfig("{")).toMatchObject({ lines: ["the file: isn't JSON"] });
    expect(readConfig("[]")).toMatchObject({ lines: ["the file: should be an object"] });
  });

  it.each(MISTAKES)("names the field and what it should be: %#", (data, line) => {
    expect(linesOf(data)).toContain(line);
    for (const each of linesOf(data)) expect(each).not.toMatch(/Invalid|expected|received/u);
  });

  it("refuses two stores with no parity entry (cl-rp1's M)", () => {
    const pair = configOf("parity");
    expect(linesOf({ ...pair, stores: pair.stores.slice(0, 2) })).toEqual([
      "stores: two stores only with a parity entry",
    ]);
  });

  it("is what the schema parses: a config written reads back the same", () => {
    const config = configOf("parity");
    expect(storeConfigSchema.parse(JSON.parse(JSON.stringify(config)))).toEqual(config);
  });
});

describe("a newer dalbo's, and another repo's (V17; cl-rp1's J)", () => {
  it("reads a newer dalbo's as that, not as a mistake", () => {
    expect(read({ ...rawConfigOf("sqlite"), format: 2, more: true })).toEqual({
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
    const other = changed("sqlite", ["repo", "id"], "ffffffffffff");
    expect(read({ ...other, format: 2 })).toMatchObject({ repoId: "ffffffffffff" });
    expect(read({ ...other, extra: 1 })).toMatchObject({ is: "invalid", repoId: "ffffffffffff" });
    expect(read(changed("sqlite", ["repo"], 7))).toMatchObject({ repoId: null });
  });
});

describe("a mistake the schema can't make, in general words", () => {
  it("never says zod's", () => {
    const issue = { path: ["stores"], message: "Too big", input: [] };
    expect(lineOf({})({ ...issue, code: "too_big", maximum: 1, origin: "array" })).toBe(
      "stores: isn't what a store's config holds",
    );
  });

  it("reads a path below what isn't an object as missing", () => {
    const issue = { code: "invalid_type", expected: "object", message: "", input: null } as const;
    for (const data of [5, null]) {
      expect(lineOf(data)({ ...issue, path: ["repo", "id"] })).toBe(
        "repo.id: missing, and should be an object",
      );
    }
  });
});
