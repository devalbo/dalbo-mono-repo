import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { versionOnes } from "#tests/unit/facts/layout/version/seen.ts";
import { backupTimeSchema } from "#src/facts/layout/backup.ts";
import { readConfig } from "#src/facts/layout/configRead.ts";
import { backupOf, MADE_AT } from "#tests/helpers/fakeFolder/fakeBackups.ts";
import { FAKE_REPO } from "#tests/helpers/fakeLayout.ts";
import {
  configOf,
  type FolderSeen,
  listOf,
  UNREADABLE,
  newest,
} from "#tests/helpers/storeConfigs.ts";
import {
  behind,
  migrated,
  SQLITE_OLDER,
} from "#tests/unit/commands/store/migrating/storesBehind.ts";

/** `facts migrate` on a SQLite file whose own list isn't its config's (slice-062, Designs 5 and 6). */

const AT_FOURTH = listOf(VERSION_1.slice(0, 4));
const AT_LAST = listOf(VERSION_1);
const LAST = versionOnes("last");
const PAST: FolderSeen = { ...SQLITE_OLDER, list: AT_LAST };
const ONE_CONFIG = behind(configOf("sqlite", FAKE_REPO, newest), ["sqlite"]);
/** SQLite alone, its config at the fourth migration. */
const ONE: FolderSeen = {
  ...PAST,
  config: readConfig(JSON.stringify(ONE_CONFIG)),
  evolu: "absent",
};

/** An old file put back under a config that's ahead of it. */
const PUT_BACK: FolderSeen = {
  ...SQLITE_OLDER,
  config: readConfig(JSON.stringify(configOf("parity", FAKE_REPO, newest))),
  list: AT_FOURTH,
};

/** Which rows may be gone, and why. */
const LOST = `dalbo: MIGRATE_FAILED: /home/me/.local/share/dalbo/0123456789ab/dalbo-db.sqlite is past dalbo-store.json: a run that stopped added ${LAST.name}, and no backup of that run's is there, so rows may be missing from it`;

describe("facts migrate where a run stopped before its config was written", () => {
  it("takes the old rows from that run's backup, and says which", async () => {
    // Arrange
    const path = backupOf("sqlite", MADE_AT);

    // Act
    const { fake, code, words } = await migrated(PAST, {
      store: "sqlite",
      stoppedBackup: { path, time: backupTimeSchema.parse(MADE_AT), version: null, bytes: 4096 },
    });

    // Assert
    expect(code).toBe(0);
    expect(words).toContain("dalbo: sqlite: current, its migrations all there already\n");
    expect(words).toContain(
      `a run stopped partway had left it past its config: the older rows were taken from its backup of ${MADE_AT}, ${path}, the one to keep`,
    );
    expect(fake.layout.written).toHaveLength(1);
  });

  it("is refused with that backup gone, the file to be filled from the others", async () => {
    // Act
    const { fake, code, words } = await migrated(PAST, { store: "sqlite" });

    // Assert
    expect(code).toBe(2);
    expect(words).toBe(
      `${LOST}\n  nothing was changed: bring the other stores up, move that file aside with its -wal and -shm, then fill it from them: pnpm dalbo facts copy`,
    );
    expect(fake.layout.migrated).toStrictEqual([]);
    expect(fake.layout.written).toStrictEqual([]);
  });

  it("is refused with that backup gone, where it's the one store, saying what may be missing", async () => {
    // Act
    const { code, words } = await migrated(ONE, {});

    // Assert
    expect(code).toBe(2);
    expect(words).toBe(
      `${LOST}\n  nothing was changed: it's the one store there is, so put back what you have of it from before that run`,
    );
  });
});

describe("facts migrate on an old file put back under a config ahead of it", () => {
  it("writes the file's own version in the config first, then goes on as from any old one", async () => {
    // Act
    const { fake, code } = await migrated(PUT_BACK, { store: "sqlite" });

    // Assert
    expect(code).toBe(0);
    expect(fake.layout.written.map(({ stores }) => stores.slice(0, 2))).toMatchObject([
      [{ version: versionOnes("fourth") }, { version: LAST }],
      [{ version: LAST }, { version: LAST }],
    ]);
  });

  it("is refused where that can't be written, nothing backed up yet", async () => {
    // Act
    const { fake, words } = await migrated(PUT_BACK, {
      store: "sqlite",
      migrateFails: "writeConfig",
    });

    // Assert
    expect(words).toBe(
      "dalbo: MIGRATE_FAILED: the config: disk full\n  nothing was changed: run it again",
    );
    expect(fake.layout.migrated).toStrictEqual([]);
  });
});

describe("facts migrate on a file that's no store", () => {
  it("is refused as every command is, nothing backed up", async () => {
    // Act
    const [empty, spoilt] = await Promise.all(
      [listOf([]), UNREADABLE].map((list) => migrated({ ...PAST, list }, { store: "sqlite" })),
    );

    // Assert
    expect(empty?.words).toMatch(/^dalbo: STORE_MISSING: /u);
    expect(spoilt?.words).toMatch(/^dalbo: STORE_UNREADABLE: /u);
    expect(empty?.fake.layout.migrated).toStrictEqual([]);
  });
});

/** SQLite alone, its config at the third migration and its file at the fourth, as an older dalbo that was stopped leaves it: the last is still to come. */
const PART_WAY: FolderSeen = {
  ...ONE,
  config: readConfig(JSON.stringify(configOf("sqlite", FAKE_REPO, VERSION_1[2] ?? newest))),
  list: AT_FOURTH,
};

describe("facts migrate where the run that stopped was an older dalbo's", () => {
  it("says what that run added, and not the migration that's still to come", async () => {
    // Act
    const { code, words } = await migrated(PART_WAY, {});

    // Assert
    expect(code).toBe(2);
    expect(words).toContain(
      `is past dalbo-store.json: a run that stopped added ${versionOnes("fourth").name}, and no backup`,
    );
  });
});

describe("facts migrate where the folder has a store the config doesn't name", () => {
  it("is refused, nothing changed", async () => {
    // Act
    const { fake, code, words } = await migrated({ ...ONE, evolu: "there" }, {});

    // Assert
    expect(code).toBe(2);
    expect(words).toMatch(/^dalbo: STORE_UNLISTED: /u);
    expect(fake.layout.migrated).toStrictEqual([]);
    expect(fake.layout.written).toStrictEqual([]);
  });
});
