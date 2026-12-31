import { COPYING } from "#tests/helpers/sqlite/kept.ts";
import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { writingStore } from "#tests/helpers/sqlite/writingStore.ts";
import { scratchFolder } from "dalbo-facts/shared-test";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it, vi } from "vitest";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { counted } from "dalbo-brands";
import { z } from "zod";
import { type BackupOf, backUp, backupsOf } from "#src/facts/layout/backup.ts";
import {
  repoIdSchema,
  STORE_FILES,
  type StoreFolder,
  storeFolderSchema,
  repoSchema,
  type FilePath,
  filePathSchema,
  type MeasureValue,
  measureValueSchema,
} from "dalbo-facts";
import { FAKE_REPO } from "#tests/helpers/fakeLayout.ts";
import { configOf, newest } from "#tests/helpers/storeConfigs.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const ID = repoIdSchema.parse("0123456789ab");
const SQLITE: BackupOf = { repo: repoSchema.parse("dalbo-mono-repo"), id: ID, store: "sqlite" };
const RENAMED = { ...SQLITE, repo: repoSchema.parse("renamed") };
const EVOLU: BackupOf = { ...SQLITE, store: "evolu" };
const NOON = Date.UTC(2026, 11, 13, 12, 0, 0);
const COUNTS = z.object({ refused: counted("rows refused", z.number()) });

/** A store folder of a test's own, empty. */
const storeFolder = () => storeFolderSchema.parse(scratchFolder().folder);

/** A SQLite file in `folder` with `rows` rows in table `t`, closed, at mode 600. */
const sqliteWith = (folder: StoreFolder, rows: MeasureValue): FilePath => {
  const file = filePathSchema.parse(join(folder, STORE_FILES.sqlite));
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL; CREATE TABLE t (id INTEGER PRIMARY KEY, at, pad TEXT)");
  db.exec("BEGIN");
  const insert = db.prepare("INSERT INTO t (at, pad) VALUES (0, ?)");
  for (const pad of Array.from({ length: rows }, () => "x".repeat(200))) insert.run(pad);
  db.exec("COMMIT");
  db.close();
  chmodSync(file, 0o600);
  return file;
};

const rowsIn = (file: FilePath): MeasureValue => {
  const db = new DatabaseSync(file, { readOnly: true });
  const { n } = db.prepare("SELECT count(*) AS n FROM t").get() ?? {};
  db.close();
  return measureValueSchema.parse(Number(n));
};

describe("a store's backup (choice 8)", () => {
  it("copies SQLite through SQLite, with its permissions and the config, named for the repo and time", async () => {
    // Arrange
    const folder = storeFolder();
    const file = sqliteWith(folder, measureValueSchema.parse(10));
    writeFileSync(join(folder, STORE_FILES.config), "{}");
    // Evolu's relay, which goes with Evolu's backup alone
    mkdirSync(join(folder, STORE_FILES.relay));

    // Act
    const made = await backUp(folder, SQLITE, NOON, COPYING);

    // Assert
    expect(made).toBe(
      join(dirname(folder), "backups", "dalbo-mono-repo-0123456789ab-sqlite-2026-12-13T12-00-00Z"),
    );
    expect(readdirSync(made).toSorted()).toStrictEqual([STORE_FILES.sqlite, STORE_FILES.config]);
    expect(rowsIn(filePathSchema.parse(join(made, STORE_FILES.sqlite)))).toBe(10);
    expect(statSync(join(made, STORE_FILES.sqlite)).mode & 0o777).toBe(statSync(file).mode & 0o777);
  });

  it("refuses another process's write for the whole of SQLite's copy, which is whole (cl-rv1's F1)", async () => {
    // Arrange
    const folder = storeFolder();
    const file = sqliteWith(folder, measureValueSchema.parse(60_000));
    const counts = filePathSchema.parse(join(folder, "..", "counts.json"));
    const writer = await writingStore(file, counts);
    await new Promise((resolve) => {
      setTimeout(resolve, 50);
    });
    const before = rowsIn(file);

    // Act
    const made = await backUp(folder, SQLITE, NOON, COPYING);
    const after = rowsIn(file);
    await writer.release();

    // Assert
    const { refused } = COUNTS.parse(JSON.parse(readFileSync(counts, "utf8")));
    expect(refused).toBeGreaterThan(0);
    const copied = rowsIn(filePathSchema.parse(join(made, STORE_FILES.sqlite)));
    expect(copied).toBeGreaterThanOrEqual(before);
    expect(copied).toBeLessThanOrEqual(after);
  });
});

describe("a store's backup: what a making folder is (slice-033a, case 20)", () => {
  it("keeps the secret of an author named making-x: only a making folder in the store's own is left out", async () => {
    // Arrange
    const folder = storeFolder();
    mkdirSync(join(folder, STORE_FILES.evolu, "authors"), { recursive: true });
    writeFileSync(join(folder, STORE_FILES.evolu, "authors", "making-x.secret"), "s");
    mkdirSync(join(folder, STORE_FILES.evolu, "making-making-x-42-a1"));

    // Act
    const made = await backUp(folder, EVOLU, NOON, COPYING);

    // Assert
    expect(readdirSync(join(made, STORE_FILES.evolu))).toStrictEqual(["authors"]);
    expect(readdirSync(join(made, STORE_FILES.evolu, "authors"))).toStrictEqual([
      "making-x.secret",
    ]);
  });
});

describe("a store's backup: Evolu's (choice 8)", () => {
  it("copies Evolu's folder and the relay's as files, permissions kept, the secrets with them", async () => {
    // Arrange
    const folder = storeFolder();
    mkdirSync(join(folder, STORE_FILES.evolu, "authors"), { recursive: true });
    writeFileSync(join(folder, STORE_FILES.evolu, "authors", "cl-vk7.secret"), "s", {
      mode: 0o600,
    });
    mkdirSync(join(folder, STORE_FILES.relay));
    writeFileSync(join(folder, STORE_FILES.relay, "relay.db"), "r");
    // a database another command is making: it may be gone by the time it's copied (slice-033, C9)
    mkdirSync(join(folder, STORE_FILES.evolu, "making-cl-rv1-42-a1"));

    // Act
    const made = await backUp(folder, EVOLU, NOON, COPYING);

    // Assert
    expect(readdirSync(join(made, STORE_FILES.evolu))).toStrictEqual(["authors"]);
    const secret = join(made, STORE_FILES.evolu, "authors", "cl-vk7.secret");
    expect([readFileSync(secret, "utf8"), statSync(secret).mode & 0o777]).toStrictEqual([
      "s",
      0o600,
    ]);
    expect(existsSync(join(made, STORE_FILES.relay, "relay.db"))).toBe(true);
  });
});

describe("a store's backup: its name (choice 8)", () => {
  it("takes the next free second for two in one, and leaves a stopped one -partial, uncounted", async () => {
    // Arrange
    const folder = storeFolder();
    sqliteWith(folder, measureValueSchema.parse(1));

    // Act
    const first = await backUp(folder, SQLITE, NOON, COPYING);
    const second = await backUp(folder, SQLITE, NOON, COPYING);

    // Assert
    expect(second.endsWith("2026-12-13T12-00-01Z")).toBe(true);

    // Arrange
    mkdirSync(`${first.replace("12-00-00Z", "11-00-00Z")}-partial`);

    // Act
    const listed = await backupsOf(folder, SQLITE);

    // Assert
    expect(listed.whole.map((each) => each.time)).toStrictEqual([
      "2026-12-13T12-00-00Z",
      "2026-12-13T12-00-01Z",
    ]);
    expect(listed.partial).toHaveLength(1);
    expect(listed.whole[0]?.bytes).toBeGreaterThan(0);
  });
});

describe("a store's backups, found again (choice 8)", () => {
  it("finds a repo's by its id, its name changed, a store at a time; with no id, by its name", async () => {
    // Arrange
    const folder = storeFolder();
    sqliteWith(folder, measureValueSchema.parse(1));
    await backUp(folder, SQLITE, NOON, COPYING);

    // Act, Assert
    const backups = await backupsOf(folder, RENAMED);
    expect(backups.whole).toHaveLength(1);
    const evolu = await backupsOf(folder, EVOLU);
    expect(evolu.whole).toHaveLength(0);

    // Arrange
    await backUp(folder, { ...SQLITE, id: null }, NOON, COPYING);

    // Act
    const byName = await backupsOf(folder, { ...SQLITE, id: null });

    // Assert
    expect(byName.whole.map((each) => each.path.split("/").at(-1))).toStrictEqual([
      "dalbo-mono-repo-sqlite-2026-12-13T12-00-00Z",
    ]);

    // Act, Assert
    const nowhere = await backupsOf(
      storeFolderSchema.parse(join(folder, "nowhere", "store")),
      SQLITE,
    );
    expect(nowhere.whole).toStrictEqual([]);
  });
});

describe("a store's backup: its version, from its config (Design 2, V32)", () => {
  it("reads the store's version from the config copied with it, none where it names no such store", async () => {
    // Arrange
    const folder = storeFolder();
    sqliteWith(folder, measureValueSchema.parse(1));
    writeFileSync(
      join(folder, STORE_FILES.config),
      JSON.stringify(configOf("sqlite", FAKE_REPO, newest)),
    );
    await backUp(folder, SQLITE, NOON, COPYING);
    writeFileSync(
      join(folder, STORE_FILES.config),
      JSON.stringify(configOf("evolu", FAKE_REPO, newest)),
    );
    await backUp(folder, SQLITE, NOON + 1000, COPYING);

    // Act
    const backups = await backupsOf(folder, SQLITE);
    const versions = backups.whole.map((each) => each.version);

    // Assert
    expect(versions).toStrictEqual([VERSION_1.at(-1), null]);
  });
});
