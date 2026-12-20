import { describe, expect, it } from "vitest";
import type { Migration, StoreConfig } from "../../../../src/facts/layout/config.ts";
import { readConfig } from "../../../../src/facts/layout/configRead.ts";
import type { StoreSeen } from "../../../../src/facts/layout/version.ts";
import { sizeOf } from "../../../../src/cli/migrateCli.ts";
import { cli } from "../../../helpers/cli.ts";
import type { FakeOptions } from "../../../helpers/fakeContext.ts";
import { fakeContext, workspaceFiles } from "../../../helpers/fakeContext.ts";
import { FAKE_REPO, NOTHING, SET_UP } from "../../../helpers/fakeLayout.ts";
import { configOf, VERSION_1 } from "../../../helpers/storeConfigs.ts";
import { JSONL_FS } from "../../../../src/facts/storeWhere.ts";

const BACKUP = "/home/me/.local/share/dalbo/backups/dalbo-mono-repo-0123456789ab";
const FOURTH = VERSION_1.at(3);
const NEWEST = VERSION_1.at(-1);

/** The pair's config, with each of `older` at version 1's fourth migration. */
const pairWith = (older: readonly ("sqlite" | "evolu")[]): StoreConfig => {
  const config = configOf("parity", FAKE_REPO);
  return {
    ...config,
    stores: config.stores.map((entry) =>
      (entry.type === "sqlite" || entry.type === "evolu") &&
      older.includes(entry.type) &&
      FOURTH !== undefined
        ? { ...entry, version: FOURTH }
        : entry,
    ),
  };
};
const seenWith = (older: readonly ("sqlite" | "evolu")[]): StoreSeen => ({
  config: readConfig(JSON.stringify(pairWith(older))),
  sqlite: { migrations: older.includes("sqlite") ? VERSION_1.slice(0, 4) : VERSION_1 },
  evolu: "there",
  [JSONL_FS]: "absent",
});
const migrated = async (seen: StoreSeen, more: FakeOptions = {}, ...args: readonly string[]) => {
  const fake = fakeContext({ files: workspaceFiles(), author: "cl-vk7", seen, ...more });
  const done = await cli(fake, "facts", "migrate", ...args);
  return { fake, code: done.code, words: done.printed.join("\n") };
};
const SQLITE_OLDER = seenWith(["sqlite"]);
const EVOLU_OLDER = seenWith(["evolu"]);

describe("facts migrate, one store a run (Design 2; devalbo: one store at a time)", () => {
  it("refuses the pair, unset or named, naming the run for each store", async () => {
    for (const store of [undefined, "parity"]) {
      const { fake, code, words } = await migrated(
        SQLITE_OLDER,
        store === undefined ? {} : { store },
      );
      expect(code).toBe(2);
      expect(words).toBe(
        "dalbo: STORE_REQUIRED: facts migrate brings one store up a run, and this folder's config has a pair\n  run it for each: DALBO_STORE=sqlite pnpm dalbo facts migrate, then DALBO_STORE=evolu pnpm dalbo facts migrate",
      );
      expect(fake.layout.migrated).toEqual([]);
    }
  });

  it("says a current store is already current, and changes nothing", async () => {
    const { fake, code, words } = await migrated(SET_UP, { store: "sqlite" });
    expect({ code, words }).toEqual({ code: 0, words: "dalbo: sqlite: already current" });
    expect([fake.layout.migrated, fake.layout.written]).toEqual([[], []]);
  });

  it("refuses a folder not set up, saying init, and one diverged or missing as any command is", async () => {
    expect((await migrated(NOTHING, { store: "sqlite" })).words).toMatch(
      /^dalbo: STORE_NOT_SET_UP/u,
    );
    const missing = { ...SQLITE_OLDER, sqlite: "absent" } as const;
    expect((await migrated(missing, { store: "sqlite" })).words).toMatch(/^dalbo: STORE_MISSING/u);
  });
});

/** The trio's config, the JSON store's claim at `version`. */
const trioAt = (version: Migration | undefined): StoreSeen => {
  const trio = configOf("trio", FAKE_REPO);
  const stores = trio.stores.map((entry) =>
    entry.type === JSONL_FS ? { ...entry, version } : entry,
  );
  return {
    ...SET_UP,
    config: readConfig(JSON.stringify({ ...trio, stores })),
    [JSONL_FS]: "there",
  };
};
const TRIO = trioAt(NEWEST);
const OLDER = trioAt(FOURTH);
const JSON_ALONE = { store: JSONL_FS };

describe("facts migrate brings the JSON store up, every row read (slice-012c, Design 7, A)", () => {
  it("says the JSON store, named alone, is current, and changes nothing", async () => {
    const { fake, code, words } = await migrated(TRIO, JSON_ALONE);
    expect({ code, words }).toEqual({ code: 0, words: "dalbo: jsonl-fs: already current" });
    expect([fake.layout.migrated, fake.layout.written]).toEqual([[], []]);
  });

  it("brings an older one up: its rows read, its claim moved to the newest, nothing backed up", async () => {
    const added = VERSION_1.slice(4).map(({ name }) => name);
    const { fake, code, words } = await migrated(OLDER, JSON_ALONE);
    expect({ code, words }).toEqual({
      code: 0,
      words: `dalbo: jsonl-fs: current, added ${added.join(", ")}: every row read, no backup, its history being git's`,
    });
    expect(fake.layout.migrated).toEqual([]);
    const json = fake.layout.written.at(-1)?.stores.find((entry) => entry.type === JSONL_FS);
    expect(json?.version).toEqual(NEWEST);
  });

  it("says it current on a second run too, a review's hash given", async () => {
    const done = await migrated(TRIO, JSON_ALONE, "--reviewed", "0123456789ab");
    expect([done.code, done.words]).toEqual([0, "dalbo: jsonl-fs: already current"]);
  });
});

describe("facts migrate refuses the JSON store, its claim not moved (slice-012c, Design 7, A)", () => {
  it("refuses one holding a row this dalbo doesn't read, MIGRATE_ROW_INVALID, naming it", async () => {
    const { fake, code, words } = await migrated(OLDER, { ...JSON_ALONE, checkJsonFails: "row" });
    expect({ code, words }).toEqual({
      code: 2,
      words:
        "dalbo: MIGRATE_ROW_INVALID: store/days/d.log.jsonl, line 3, can't be migrated: slikAnswers isn't known\n  nothing was changed: the JSON store can't be brought up while it holds the row",
    });
    expect(fake.layout.written).toEqual([]);
  });

  it("says a log not read, or the config not written, MIGRATE_FAILED, nothing lost", async () => {
    const unread = await migrated(OLDER, { ...JSON_ALONE, checkJsonFails: "read" });
    expect(unread.words).toMatch(
      /^dalbo: MIGRATE_FAILED: the JSON store's logs: permission denied/u,
    );
    const unwritten = await migrated(OLDER, { ...JSON_ALONE, migrateFails: "writeConfig" });
    expect(unwritten.words).toMatch(/^dalbo: MIGRATE_FAILED: the config: disk full/u);
  });

  it("refuses an unreleased dalbo, DALBO_UNRELEASED, reading nothing", async () => {
    const code = { landed: { is: "not-landed", why: "commit" } } as const;
    const done = await migrated(OLDER, { ...JSON_ALONE, checkJsonFails: "read", code });
    expect(done.words).toMatch(/^dalbo: DALBO_UNRELEASED: /u);
  });

  it("refuses it missing as any command does, and names only SQLite's and Evolu's runs", async () => {
    expect((await migrated({ ...TRIO, [JSONL_FS]: "absent" }, JSON_ALONE)).words).toMatch(
      /^dalbo: STORE_MISSING: store isn't in .*, and dalbo-store.json says it was made/u,
    );
    expect((await migrated(TRIO)).words).toMatch(
      /run it for each: DALBO_STORE=sqlite pnpm dalbo facts migrate, then DALBO_STORE=evolu pnpm dalbo facts migrate$/u,
    );
  });
});

describe("facts migrate brings an older store up (Design 2, its 1 to 6)", () => {
  it("backs SQLite up, adds its migrations, then writes its version alone", async () => {
    const { fake, code, words } = await migrated(SQLITE_OLDER, { store: "sqlite" });
    expect(code).toBe(0);
    expect(words).toBe(
      [
        `dalbo: backed up sqlite to ${BACKUP}-sqlite-2026-12-13T08-00-00Z`,
        "  it holds the store, as the store does: yours to delete once you've checked it",
        "dalbo: sqlite: current, added 20261206171733_facts",
      ].join("\n"),
    );
    expect(fake.layout.migrated).toEqual(["backed up sqlite", "brought up sqlite"]);
    expect(fake.layout.written).toEqual([pairWith([])]);
  });

  it("backs Evolu up, opens each author's database, and leaves SQLite's version as it was", async () => {
    const both = seenWith(["sqlite", "evolu"]);
    const { fake, words } = await migrated(both, { store: "evolu" });
    expect(words).toMatch(/^ {2}it holds the store's secrets, as the store does/mu);
    expect(words).toMatch(/^dalbo: evolu: current, for devalbo$/mu);
    expect(fake.layout.written).toEqual([pairWith(["sqlite"])]);
    expect(fake.layout.migrated).toEqual(["backed up evolu", "brought up evolu"]);
  });

  it("finds the store brought up by another once the lock is had: already current", async () => {
    const { words } = await migrated(EVOLU_OLDER, {
      store: "evolu",
      underLock: (layout) => {
        layout.seen = SET_UP;
      },
    });
    expect(words).toBe("dalbo: evolu: already current");
  });

  it("is refused, STORE_LOCKED, with the lock held past the wait", async () => {
    expect((await migrated(EVOLU_OLDER, { store: "evolu", locked: true })).words).toMatch(
      /^dalbo: STORE_LOCKED/u,
    );
  });
});

describe("facts migrate's failures, each step named, with the backup (MIGRATE_FAILED)", () => {
  it("at the backup: nothing was changed", async () => {
    const { code, words } = await migrated(SQLITE_OLDER, {
      store: "sqlite",
      migrateFails: "backUp",
    });
    expect({ code, words }).toEqual({
      code: 2,
      words:
        "dalbo: MIGRATE_FAILED: backing up: no space left\n  nothing was changed: run it again",
    });
  });

  it("at SQLite's migrations, an author's Evolu, and the config: nothing lost, the backup named", async () => {
    const after = `nothing was lost: run it again; as it was before: ${BACKUP}`;
    const sqlite = await migrated(SQLITE_OLDER, { store: "sqlite", migrateFails: "sqlite" });
    expect(sqlite.words).toBe(
      `dalbo: MIGRATE_FAILED: sqlite's migrations: no such table: slice\n  ${after}-sqlite-2026-12-13T08-00-00Z`,
    );
    const evolu = await migrated(EVOLU_OLDER, { store: "evolu", migrateFails: "evolu" });
    expect(evolu.words).toMatch(
      /^dalbo: MIGRATE_FAILED: evolu, for cl-albo1: database is locked\n/u,
    );
    const config = await migrated(EVOLU_OLDER, { store: "evolu", migrateFails: "writeConfig" });
    expect(config.words).toMatch(/^dalbo: MIGRATE_FAILED: the config: disk full\n/u);
    expect(config.fake.layout.written).toEqual([]);
  });
});

describe("facts migrate's backups said (Design 2: over 3; cl-rp1's I)", () => {
  it("lists a store's backups once there are over 3, oldest first, with sizes", async () => {
    const backupsThere = ["2026-12-10T08-00-00Z", "2026-12-11T08-00-00Z", "2026-12-12T08-00-00Z"];
    const { words } = await migrated(SQLITE_OLDER, { store: "sqlite", backupsThere });
    expect(words).toMatch(
      /^dalbo: dalbo-mono-repo has 4 backups of sqlite, each with the store's facts:\n {2}2026-12-10T08-00-00Z {2}1\.3 MB\n(?:.*\n){3} {2}yours to delete, in \/home\/me\/\.local\/share\/dalbo\/backups: the oldest first/mu,
    );
  });

  it("lists none at 3, the new one counted", async () => {
    const backupsThere = ["2026-12-11T08-00-00Z", "2026-12-12T08-00-00Z"];
    const { words } = await migrated(SQLITE_OLDER, { store: "sqlite", backupsThere });
    expect(words).toMatch(/^dalbo: sqlite: current, added /mu);
    expect(words).not.toMatch(/backups of sqlite/u);
  });

  it("says Evolu's backups hold its secrets, and an Evolu with no author yet", async () => {
    const backupsThere = ["2026-12-10T08-00-00Z", "2026-12-11T08-00-00Z", "2026-12-12T08-00-00Z"];
    const { words } = await migrated(EVOLU_OLDER, {
      store: "evolu",
      backupsThere,
      evoluAuthors: [],
    });
    expect(words).toMatch(/^dalbo: evolu: current, for no author yet$/mu);
    expect(words).toMatch(/has 4 backups of evolu, each with the store's secrets:$/mu);
  });

  it("names the whole backup a stopped run left as the store as it was before (V32)", async () => {
    const backupsThere = ["2026-12-11T08-00-00Z", "2026-12-12T08-00-00Z"];
    const stopped = { store: "sqlite", backupsThere, stoppedThere: "2026-12-12T08-00-00Z" };
    expect((await migrated(SQLITE_OLDER, stopped)).words).toMatch(
      new RegExp(
        `^dalbo: ${BACKUP}-sqlite-2026-12-12T08-00-00Z was left by a run that stopped: it's the store as it was before, the one to keep$`,
        "mu",
      ),
    );
    const finished = await migrated(SQLITE_OLDER, { store: "sqlite", backupsThere });
    expect(finished.words).not.toMatch(/a run that stopped/u);
  });

  it("says a backup left partway, to delete, and doesn't count it", async () => {
    const { words } = await migrated(EVOLU_OLDER, { store: "evolu", partialThere: true });
    expect(words).toMatch(/-partial was stopped partway, so it isn't a backup: delete it$/mu);
    expect(words).not.toMatch(/backups of evolu/u);
    expect(NEWEST).toBeDefined();
  });
});

describe("facts migrate refused before it brings anything up (Design 1, as every command)", () => {
  it("refuses a config it can't read, a store the config doesn't name, and no author", async () => {
    const unread = await migrated(
      { ...SQLITE_OLDER, config: readConfig("{") },
      { store: "sqlite" },
    );
    expect([unread.code, unread.words]).toEqual([
      2,
      expect.stringMatching(/^dalbo: STORE_CONFIG_INVALID: /u),
    ]);
    const sqliteOnly: StoreSeen = {
      config: readConfig(JSON.stringify(configOf("sqlite", FAKE_REPO))),
      sqlite: { migrations: VERSION_1.slice(0, 4) },
      evolu: "absent",
      [JSONL_FS]: "absent",
    };
    const unknown = await migrated(sqliteOnly, { store: "evolu" });
    expect(unknown.words).toMatch(/^dalbo: VALUE_INVALID: DALBO_STORE: evolu isn't a store /u);
    const fake = fakeContext({ files: workspaceFiles(), seen: SQLITE_OLDER, store: "sqlite" });
    expect((await cli(fake, "facts", "migrate")).printed.join("\n")).toMatch(
      /^dalbo: AUTHOR_REQUIRED: /u,
    );
    expect([unread, unknown].map((each) => each.fake.layout.migrated)).toEqual([[], []]);
  });

  it("gives a size as a person reads it", () => {
    expect([sizeOf(1_300_000), sizeOf(12_400), sizeOf(512)]).toEqual(["1.3 MB", "12 kB", "512 B"]);
  });
});
