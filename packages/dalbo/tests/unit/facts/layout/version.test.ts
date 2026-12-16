import { describe, expect, it } from "vitest";
import type { Migration, StoreId } from "../../../../src/facts/layout/config.ts";
import { migrationSchema, storeIdSchema } from "../../../../src/facts/layout/config.ts";
import type { ConfigRead } from "../../../../src/facts/layout/configRead.ts";
import { readConfig } from "../../../../src/facts/layout/configRead.ts";
import type { StoreSeen, StoreVersion } from "../../../../src/facts/layout/version.ts";
import { judge, sqliteWordsSchema } from "../../../../src/facts/layout/version.ts";
import { JSONL_FS, repoIdSchema } from "../../../../src/facts/storeWhere.ts";
import { configOf, rawConfigOf, VERSION_1 } from "../../../helpers/storeConfigs.ts";
import type { Held } from "../../../helpers/storeConfigs.ts";

const UNREADABLE = { unreadable: sqliteWordsSchema.parse("file is not a database") };
const REPO = repoIdSchema.parse("a5e9d7879587");
const ids = (...names: readonly string[]): readonly StoreId[] =>
  names.map((name) => storeIdSchema.parse(name));
const PAIR = ids("sqlite", "evolu");
const names = (list: readonly Migration[]): readonly string[] => list.map((m) => m.name);
const read = (stores: Held): ConfigRead => readConfig(JSON.stringify(configOf(stores)));

/** A pair set up at version 1, both there; each test changes what it's about. */
const seen = (over: Partial<StoreSeen> = {}): StoreSeen => ({
  config: read("parity"),
  sqlite: { migrations: VERSION_1 },
  evolu: "there",
  [JSONL_FS]: "absent",
  ...over,
});

const changedHash = (m: Migration): Migration =>
  migrationSchema.parse({ ...m, hash: m.hash.replace(/^./u, (c) => (c === "0" ? "1" : "0")) });
const changedName = (m: Migration): Migration =>
  migrationSchema.parse({ ...m, name: m.name.replace("_facts", "_other") });
const sixth = migrationSchema.parse({ name: "20261213000000_facts", hash: "a".repeat(64) });

const judged = (list: readonly Migration[]): StoreVersion =>
  judge(seen({ sqlite: { migrations: list } }), VERSION_1, REPO, ids("sqlite"));

const diverged = (list: readonly Migration[], name: string): void => {
  expect(judged(list)).toEqual({ is: "diverged", unknown: { migration: name } });
};

/** A pair's config with Evolu's version (and SQLite's, which its list overrules) set to `claim`. */
const claiming = (claim: Migration): ConfigRead =>
  readConfig(
    JSON.stringify(configOf("parity")).replaceAll(
      JSON.stringify(VERSION_1.at(-1)),
      JSON.stringify(claim),
    ),
  );

/** Another repo's config, from this one's. */
const other = (data: Record<PropertyKey, unknown>): ConfigRead =>
  readConfig(JSON.stringify({ ...data, repo: { id: "ffffffffffff", name: "other" } }));

describe("a list of migrations against dalbo's (V2)", () => {
  it("is older by each prefix, naming the rest in order, and current when whole", () => {
    for (let at = 0; at < VERSION_1.length; at += 1) {
      expect(judged(VERSION_1.slice(0, at))).toEqual({
        is: "older",
        why: [{ why: "migrations", store: "sqlite", missing: names(VERSION_1.slice(at)) }],
      });
    }
    expect(judged(VERSION_1)).toEqual({ is: "current" });
  });

  it("is diverged by any one changed, left out or swapped, naming it, and by a sixth", () => {
    for (const [at, m] of VERSION_1.entries()) {
      const others = (put: readonly Migration[]): readonly Migration[] => [
        ...VERSION_1.slice(0, at),
        ...put,
        ...VERSION_1.slice(at + 1),
      ];
      diverged(others([changedHash(m)]), m.name);
      diverged(others([changedName(m)]), changedName(m).name);
      const next = VERSION_1[at + 1];
      if (next !== undefined) {
        diverged(others([]), next.name);
        diverged([...VERSION_1.slice(0, at), next, m, ...VERSION_1.slice(at + 2)], next.name);
      }
    }
    diverged([...VERSION_1, sixth], sixth.name);
  });
});

describe("Evolu by the config, SQLite by its own list (V4)", () => {
  it("takes SQLite's list over what the config says of it", () => {
    const raw = rawConfigOf("parity");
    const config = readConfig(
      JSON.stringify(raw).replace(
        /"8551454e[0-9a-f]+"(?=\}\},\{"id":"evolu")/u,
        JSON.stringify("b".repeat(64)),
      ),
    );
    expect(config.is).toBe("read");
    expect(judge(seen({ config }), VERSION_1, REPO, ids("sqlite"))).toEqual({ is: "current" });
  });

  it("reads Evolu's claim: an earlier migration is older, one dalbo doesn't know diverged", () => {
    const second = VERSION_1[1];
    if (second === undefined) throw new Error("version 1 has five migrations");
    expect(judge(seen({ config: claiming(second) }), VERSION_1, REPO, ids("evolu"))).toEqual({
      is: "older",
      why: [{ why: "migrations", store: "evolu", missing: names(VERSION_1.slice(2)) }],
    });
    expect(judge(seen({ config: claiming(sixth) }), VERSION_1, REPO, ids("evolu"))).toEqual({
      is: "diverged",
      unknown: { migration: sixth.name },
    });
  });
});

/** The trio set up at version 1, its JSON store's `store/` there, its claim `claim`. */
const trio = (claim: Migration, json: StoreSeen[typeof JSONL_FS] = "there"): StoreSeen =>
  seen({
    config: readConfig(
      JSON.stringify(configOf("trio")).replace(
        /("type":"jsonl-fs",.*?"version":)\{[^}]*\}/u,
        `$1${JSON.stringify(claim)}`,
      ),
    ),
    [JSONL_FS]: json,
  });
const TRIO = ids("sqlite", "evolu", JSONL_FS);

describe("the JSON store by the config, as Evolu is (slice-003a3, part 4; cl-rp1's 3)", () => {
  const newest = VERSION_1.at(-1) ?? sixth;
  it("is current with its store/ there and its claim dalbo's newest", () => {
    expect(judge(trio(newest), VERSION_1, REPO, TRIO)).toEqual({ is: "current" });
  });

  it("is missing when its store/ isn't there, as an entry added by hand is", () => {
    expect(judge(trio(newest, "absent"), VERSION_1, REPO, TRIO)).toEqual({
      is: "missing",
      stores: [JSONL_FS],
    });
    expect(judge(trio(newest, "absent"), VERSION_1, REPO, PAIR)).toEqual({ is: "current" });
  });

  it("reads its claim: an earlier migration is older, one dalbo doesn't know diverged", () => {
    expect(judge(trio(VERSION_1[3] ?? sixth), VERSION_1, REPO, TRIO)).toEqual({
      is: "older",
      why: [{ why: "migrations", store: JSONL_FS, missing: names(VERSION_1.slice(4)) }],
    });
    expect(judge(trio(sixth), VERSION_1, REPO, TRIO)).toEqual({
      is: "diverged",
      unknown: { migration: sixth.name },
    });
  });
});

describe("a folder not set up, or another repo's (Design 1)", () => {
  it("is not set up with no config, naming what's there, the relay and the lock not counted", () => {
    const none: ConfigRead = { is: "none" };
    expect(
      judge(seen({ config: none, sqlite: "absent", evolu: "absent" }), VERSION_1, REPO, PAIR),
    ).toEqual({ is: "not-set-up", found: [] });
    expect(judge(seen({ config: none }), VERSION_1, REPO, PAIR)).toEqual({
      is: "not-set-up",
      found: ["sqlite", "evolu"],
    });
    expect(judge(seen({ config: none, evolu: "absent" }), VERSION_1, REPO, PAIR)).toEqual({
      is: "not-set-up",
      found: ["sqlite"],
    });
  });

  it("is another repo's when the config says so, before anything else (cl-rp1's J)", () => {
    for (const config of [
      other(rawConfigOf("parity")),
      other({ ...rawConfigOf("parity"), format: 2 }),
      other({ ...rawConfigOf("parity"), extra: true }),
    ]) {
      expect(judge(seen({ config, sqlite: "absent" }), VERSION_1, REPO, PAIR)).toEqual({
        is: "wrong-repo",
        holds: "ffffffffffff",
      });
      expect(judge(seen({ config }), VERSION_1, null, PAIR).is).not.toBe("wrong-repo");
    }
  });
});

describe("a folder's version, by what's in it (Design 1)", () => {
  it("is diverged by a newer dalbo's config, and refused in words by a mistake", () => {
    expect(
      judge(
        seen({ config: readConfig(JSON.stringify({ ...rawConfigOf("parity"), format: 2 })) }),
        VERSION_1,
        REPO,
        PAIR,
      ),
    ).toEqual({ is: "diverged", unknown: { format: 2 } });
    expect(judge(seen({ config: readConfig("{") }), VERSION_1, REPO, PAIR)).toEqual({
      is: "config-invalid",
      lines: ["the file: isn't JSON"],
    });
  });

  it("is missing, unreadable or unlisted by what the folder holds", () => {
    expect(judge(seen({ sqlite: "absent" }), VERSION_1, REPO, PAIR)).toEqual({
      is: "missing",
      stores: ["sqlite"],
    });
    expect(judge(seen({ sqlite: "absent", evolu: "absent" }), VERSION_1, REPO, PAIR)).toEqual({
      is: "missing",
      stores: ["sqlite", "evolu"],
    });
    expect(judge(seen({ sqlite: UNREADABLE }), VERSION_1, REPO, PAIR)).toEqual({
      is: "unreadable",
      store: "sqlite",
      why: "file is not a database",
    });
    expect(judge(seen({ config: read("sqlite") }), VERSION_1, REPO, ids("sqlite"))).toEqual({
      is: "unlisted",
      stores: ["evolu"],
    });
  });

  it("judges the stores a command opens, and no other (Done when 9)", () => {
    const evoluOlder = seen({ config: read("parity"), evolu: "there", sqlite: UNREADABLE });
    expect(judge(evoluOlder, VERSION_1, REPO, ids("evolu"))).toEqual({ is: "current" });
    expect(judge(seen({ evolu: "absent" }), VERSION_1, REPO, ids("sqlite"))).toEqual({
      is: "current",
    });
    expect(judge(seen({ evolu: "absent" }), VERSION_1, REPO, PAIR)).toEqual({
      is: "missing",
      stores: ["evolu"],
    });
  });
});

describe("the worst of them, in order (V1)", () => {
  // each pair of neighbours: wrong repo, diverged, unreadable, unlisted, older, missing, current
  const older = { migrations: VERSION_1.slice(0, 4) };
  const cases: readonly (readonly [string, StoreSeen, StoreVersion["is"]])[] = [
    [
      "diverged over unreadable",
      seen({
        sqlite: UNREADABLE,
        config: readConfig(
          JSON.stringify(configOf("parity")).replaceAll(
            JSON.stringify(VERSION_1.at(-1)),
            JSON.stringify(sixth),
          ),
        ),
      }),
      "diverged",
    ],
    [
      "unreadable over unlisted",
      seen({ config: read("sqlite"), sqlite: UNREADABLE }),
      "unreadable",
    ],
    ["unlisted over older", seen({ config: read("sqlite"), sqlite: older }), "unlisted"],
    ["older over missing", seen({ sqlite: older, evolu: "absent" }), "older"],
    ["missing over current", seen({ evolu: "absent" }), "missing"],
  ];
  it.each(cases)("%s", (_, folder, worst) => {
    expect(judge(folder, VERSION_1, REPO, PAIR).is).toBe(worst);
  });

  it("says every store that's older together", () => {
    const second = VERSION_1[1];
    if (second === undefined) throw new Error("version 1 has five migrations");
    const config = readConfig(
      JSON.stringify(configOf("parity")).replaceAll(
        JSON.stringify(VERSION_1.at(-1)),
        JSON.stringify(second),
      ),
    );
    expect(
      judge(seen({ config, sqlite: { migrations: VERSION_1.slice(0, 3) } }), VERSION_1, REPO, PAIR),
    ).toEqual({
      is: "older",
      why: [
        { why: "migrations", store: "sqlite", missing: names(VERSION_1.slice(3)) },
        { why: "migrations", store: "evolu", missing: names(VERSION_1.slice(2)) },
      ],
    });
  });
});
