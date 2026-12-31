import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { THREE_THERE } from "#tests/helpers/fakeFolder/fakeBackups.ts";
import { describe, expect, it } from "vitest";
import { readConfig } from "#src/facts/layout/configRead.ts";
import type { StoreSeen } from "#src/facts/layout/version.ts";
import { sizeOf } from "#src/cli/migrateCli.ts";
import { cli } from "#tests/helpers/cli.ts";
import { type FakeOptions, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { FAKE_REPO } from "#tests/helpers/fakeLayout.ts";
import { configOf, newest } from "#tests/helpers/storeConfigs.ts";
import { TEN_SECONDS, JSONL_FS, storeFolderSchema } from "dalbo-facts";
import { lockedBySomebody } from "dalbo-facts/shared-test";
import {
  BACKUP,
  migrated,
  SQLITE_OLDER,
  EVOLU_OLDER,
} from "#tests/unit/commands/store/migrating/storesBehind.ts";

const NEWEST = VERSION_1.at(-1);

describe("facts migrate, a lock held past its wait at a step (slice-033, C7)", () => {
  it("is refused, STORE_LOCKED, naming no backup", async () => {
    // Arrange
    const fake = fakeContext({
      files: workspaceFiles("dalbo-mono-repo"),
      author: "cl-vk7",
      seen: SQLITE_OLDER,
      store: "sqlite",
    });
    const locked = lockedBySomebody(
      storeFolderSchema.parse("/stores/a"),
      TEN_SECONDS.ms(),
      "sqlite",
    );
    const refuse = () => Promise.reject(locked);

    // Act, Assert
    const { storesToMigrate } = fake.ctx.facts;
    const stores: typeof storesToMigrate = (asked) =>
      storesToMigrate(asked).map((each) => ({
        ...each,
        keeping: { ...each.keeping, broughtUp: refuse },
      }));
    for (const step of [{ backUp: refuse }, { storesToMigrate: stores }]) {
      const facts = { ...fake.ctx.facts, ...step };
      const { code, printed } = await cli(
        { ...fake, ctx: { ...fake.ctx, facts } },
        "facts",
        "migrate",
      );
      expect(code).toBe(2);
      expect(printed.join("\n")).toMatch(
        /^dalbo: STORE_LOCKED: .* for more than 10 s\n {2}who had it: a dalbo that left no note\n {2}run this again once it's done$/u,
      );
    }
    expect(fake.layout.written).toStrictEqual([]);
  });
});

describe("facts migrate's failures, each step named, with the backup (MIGRATE_FAILED)", () => {
  it("at the backup: nothing was lost", async () => {
    // Act
    const { code, words } = await migrated(SQLITE_OLDER, {
      store: "sqlite",
      migrateFails: "backUp",
    });

    // Assert
    expect({ code, words }).toStrictEqual({
      code: 2,
      words:
        "dalbo: MIGRATE_FAILED: backing up: no space left\n  nothing was lost: run it again, and it goes on from there",
    });
  });

  it("at SQLite's migrations, an author's Evolu, and the config: nothing lost, the backup named", async () => {
    // Arrange
    const after = `nothing was lost: run it again; as it was before: ${BACKUP}`;

    // Act
    const sqlite = await migrated(SQLITE_OLDER, { store: "sqlite", migrateFails: "sqlite" });

    // Assert
    expect(sqlite.words).toBe(
      `dalbo: MIGRATE_FAILED: sqlite's migrations: no such table: slice\n  ${after}-sqlite-2026-12-13T08-00-00Z`,
    );

    // Act
    const evolu = await migrated(EVOLU_OLDER, { store: "evolu", migrateFails: "evolu" });

    // Assert
    expect(evolu.words).toMatch(
      /^dalbo: MIGRATE_FAILED: evolu, for cl-albo1: database is locked\n/u,
    );

    // Act
    const config = await migrated(EVOLU_OLDER, { store: "evolu", migrateFails: "writeConfig" });

    // Assert
    expect(config.words).toMatch(/^dalbo: MIGRATE_FAILED: the config: disk full\n/u);
    expect(config.fake.layout.written).toStrictEqual([]);
  });
});

const TWO_THERE = THREE_THERE.slice(1);

describe("facts migrate's backups said (Design 2: over 3; cl-rp1's I)", () => {
  it("lists a store's backups once there are over 3, oldest first, with sizes", async () => {
    // Act
    const { words } = await migrated(SQLITE_OLDER, { store: "sqlite", backupsThere: THREE_THERE });

    // Assert
    expect(words).toMatch(
      /^dalbo: dalbo-mono-repo has 4 backups of sqlite, each with the store's facts:\n {2}2026-12-10T08-00-00Z {2}1\.3 MB\n(?:.*\n){3} {2}yours to delete, in \/home\/me\/\.local\/share\/dalbo\/backups: the oldest first/mu,
    );
  });

  it("lists none at 3, the new one counted", async () => {
    // Act
    const { words } = await migrated(SQLITE_OLDER, { store: "sqlite", backupsThere: TWO_THERE });

    // Assert
    expect(words).toMatch(/^dalbo: sqlite: current, added /mu);
    expect(words).not.toMatch(/backups of sqlite/u);
  });

  it("says Evolu's backups hold its secrets, and an Evolu with no author yet", async () => {
    // Act
    const { words } = await migrated(EVOLU_OLDER, {
      store: "evolu",
      backupsThere: THREE_THERE,
    });

    // Assert
    expect(words).toMatch(/^dalbo: evolu: current, for no author yet$/mu);
    expect(words).toMatch(/has 4 backups of evolu, each with the store's secrets:$/mu);
  });
});

describe("facts migrate's backups, one left by a stopped run (V32)", () => {
  it("names the whole backup a stopped run left as the store as it was before (V32)", async () => {
    // Arrange
    const stopped: FakeOptions = {
      store: "sqlite",
      backupsThere: TWO_THERE,
      stoppedThere: "2026-12-12T08-00-00Z",
    };

    // Act, Assert
    const outcome = await migrated(SQLITE_OLDER, stopped);
    expect(outcome.words).toMatch(
      new RegExp(
        `^dalbo: ${BACKUP}-sqlite-2026-12-12T08-00-00Z was left by a run that stopped: it's the store as it was before, the one to keep$`,
        "mu",
      ),
    );

    // Act
    const finished = await migrated(SQLITE_OLDER, { store: "sqlite", backupsThere: TWO_THERE });

    // Assert
    expect(finished.words).not.toMatch(/a run that stopped/u);
  });

  it("says a backup left partway, to delete, and doesn't count it", async () => {
    // Act
    const { words } = await migrated(EVOLU_OLDER, { store: "evolu", partialThere: true });

    // Assert
    expect(words).toMatch(/-partial was stopped partway, so it isn't a backup: delete it$/mu);
    expect(words).not.toMatch(/backups of evolu/u);
    expect(NEWEST).toBeDefined();
  });
});

describe("facts migrate refused before it brings anything up (Design 1, as every command)", () => {
  it("refuses a config it can't read, a store the config doesn't name, and no author", async () => {
    // Act
    const unread = await migrated(
      { ...SQLITE_OLDER, config: readConfig("{") },
      { store: "sqlite" },
    );

    // Assert
    expect([unread.code, unread.words]).toStrictEqual([
      2,
      expect.stringMatching(/^dalbo: STORE_CONFIG_INVALID: /u),
    ]);

    // Arrange
    const sqliteOnly: StoreSeen = {
      config: readConfig(JSON.stringify(configOf("sqlite", FAKE_REPO, newest))),
      sqlite: "there",
      evolu: "absent",
      [JSONL_FS]: "absent",
    };

    // Act
    const unknown = await migrated(sqliteOnly, { store: "evolu" });

    // Assert
    expect(unknown.words).toMatch(/^dalbo: VALUE_INVALID: DALBO_STORE: evolu isn't a store /u);

    // Arrange
    const fake = fakeContext({
      files: workspaceFiles("dalbo-mono-repo"),
      seen: SQLITE_OLDER,
      store: "sqlite",
    });

    // Act, Assert
    const told = await cli(fake, "facts", "migrate");
    expect(told.printed.join("\n")).toMatch(/^dalbo: AUTHOR_REQUIRED: /u);
    expect([unread, unknown].map((each) => each.fake.layout.migrated)).toStrictEqual([[], []]);
  });
});

describe("a backup's size", () => {
  it("gives a size as a person reads it", () => {
    // Act, Assert
    expect([sizeOf(1_300_000), sizeOf(12_400), sizeOf(512)]).toStrictEqual([
      "1.3 MB",
      "12 kB",
      "512 B",
    ]);
  });
});
