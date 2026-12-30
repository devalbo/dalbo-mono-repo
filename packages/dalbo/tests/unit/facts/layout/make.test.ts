import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it, vi } from "vitest";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { factsOver } from "#src/adapters/facts.ts";
import { configText } from "#src/adapters/opening/make.ts";
import {
  agentSchema,
  JSONL_FS,
  STORE_FILES,
  type StoreFolder,
  storeFolderSchema,
  repoSchema,
  type JsonRoot,
  jsonRootSchema,
} from "dalbo-facts";
import { madeStoreOf } from "#src/facts/layout/version.ts";
import { configOf, THIS_REPO, newest } from "#tests/helpers/storeConfigs.ts";
import { factsGiven } from "#shared-test/opening.ts";
import { lockHolder } from "#tests/helpers/locks/lockHolder.ts";
import { listOnceIn, sqliteIn, VERSION_4 } from "dalbo-store-sqlite/shared-test";
import { scratchFolder, waitOf } from "dalbo-facts/shared-test";
import { evoluAuthorsIn, evoluFolderSchema } from "dalbo-store-evolu";
import { storeConfigSchema } from "#src/facts/layout/config.ts";
import type { BackupOf } from "#src/facts/layout/backup.ts";
import { StoreLocked } from "dalbo-facts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const AUTHOR = agentSchema.parse("cl-vk7");
const facts = factsOver(factsGiven({}));

/** A store folder of a test's own, not made yet. */
const storeFolder = () => storeFolderSchema.parse(join(scratchFolder().folder, "made"));

/** The JSON store's config, at `root`. */
const jsonConfigAt = (root: JsonRoot) => {
  const config = configOf(JSONL_FS, THIS_REPO, newest);
  const stores = config.stores.map((entry) =>
    entry.type === JSONL_FS ? { ...entry, config: { root } } : entry,
  );
  return storeConfigSchema.parse({ ...config, stores });
};

describe("a store made whole (choice 3)", () => {
  it("makes SQLite's file at this dalbo's newest, and closes it, leaving no -wal", async () => {
    // Arrange
    const folder = storeFolder();

    // Act
    await facts.make(folder, "sqlite", AUTHOR);

    // Assert
    expect(readdirSync(folder)).toStrictEqual([STORE_FILES.sqlite]);
    expect(listOnceIn(sqliteIn(folder))).toStrictEqual({ is: "list", migrations: VERSION_4 });
    expect(facts.known).toStrictEqual(VERSION_4);
  });

  it("makes the author's Evolu database, its tables made by a list", async () => {
    // Arrange
    const folder = storeFolder();

    // Act
    await facts.make(folder, "evolu", AUTHOR);

    // Assert
    const evolu = evoluFolderSchema.parse(join(folder, STORE_FILES.evolu));
    await expect(evoluAuthorsIn(evolu)).resolves.toStrictEqual([AUTHOR]);
    expect(existsSync(join(folder, STORE_FILES.sqlite))).toBe(false);
  });
});

describe("the config written (choice 10)", () => {
  it("is two spaces, the schema's order, a line end last, renamed over the old", async () => {
    // Arrange
    const folder = storeFolder();

    // Act
    await facts.writeConfig(folder, configOf("sqlite", THIS_REPO, newest));
    await facts.writeConfig(folder, configOf("parity", THIS_REPO, newest));

    // Assert
    const text = readFileSync(join(folder, STORE_FILES.config), "utf8");
    expect(text).toBe(configText(configOf("parity", THIS_REPO, newest)));
    expect(text).toMatch(/^\{\n {2}"format": 1,\n {2}"repo": \{/u);
    expect(text.endsWith("}\n")).toBe(true);
    expect(readdirSync(folder)).toStrictEqual([STORE_FILES.config]);
    const look = await facts.look(folder);
    expect(look.config).toMatchObject({
      is: "read",
      config: configOf("parity", THIS_REPO, newest),
    });
  });
});

describe("the lock through the facts (choice 2)", () => {
  it("is held, giving what its body gave, and is `StoreLocked` while another process keeps it", async () => {
    // Arrange
    const folder = storeFolder();

    // Act, Assert
    await expect(facts.holdingLock(folder, () => Promise.resolve(7))).resolves.toBe(7);

    // Arrange
    const short = factsOver(factsGiven({ lockWait: waitOf(50) }));
    const other = await lockHolder(folder);

    // Act, Assert
    try {
      const started = Date.now();
      await expect(short.holdingLock(folder, () => Promise.resolve(7))).rejects.toThrow(
        StoreLocked,
      );
      expect(Date.now() - started).toBeLessThan(2000);
    } finally {
      await other.release();
    }
  });

  it("throws what isn't another's hold", async () => {
    // Arrange
    const folder = storeFolder();
    await facts.holdingLock(folder, () => Promise.resolve(null));
    writeFileSync(join(folder, STORE_FILES.lock), "x".repeat(200));

    // Act, Assert
    await expect(facts.holdingLock(folder, () => Promise.resolve(null))).rejects.toThrow(
      "file is not a database",
    );
  });
});

describe("the wait, given to what else waits for the store (slice-033, Design 1)", () => {
  it("is the backup's and the bring-up's, SQLite held past it, and nothing is left whole", async () => {
    // Arrange
    const folder = storeFolder();
    await facts.make(folder, "sqlite", AUTHOR);
    const short = factsOver(factsGiven({ lockWait: waitOf(20) }));
    using holder = new DatabaseSync(sqliteIn(folder));
    holder.exec("PRAGMA locking_mode = EXCLUSIVE; BEGIN IMMEDIATE; CREATE TABLE held (x); COMMIT;");
    const of: BackupOf = { repo: repoSchema.parse("a/repo"), id: null, store: "sqlite" };

    // Act, Assert
    await expect(short.backUp(folder, of, Date.now())).rejects.toThrow(StoreLocked);
    const backups = await short.backups(folder, of);
    expect(backups.whole).toStrictEqual([]);

    // Act, Assert
    const up = short.holdingLock(folder, (held) =>
      Promise.all(
        short
          .storesToMigrate({ folder, holds: ["sqlite"], recordsFolder: null, held })
          .map(({ keeping }) => keeping.broughtUp()),
      ),
    );
    await expect(up).rejects.toThrow(StoreLocked);
  });
});

describe("a lost SQLite file filled apart (choice 9)", () => {
  it("deletes one a stopped copy left, makes it current, and puts it in place once done", async () => {
    // Arrange
    const folder = storeFolder();
    const left = join(folder, STORE_FILES.filling);
    mkdirSync(left, { recursive: true });
    writeFileSync(join(left, STORE_FILES.sqlite), "part of a store");

    // Act
    const filling = await facts.fillSqlite(folder, AUTHOR);

    // Assert
    expect(filling.store.folder).toBe(left);
    expect(listOnceIn(sqliteIn(storeFolderSchema.parse(left)))).toStrictEqual({
      is: "list",
      migrations: VERSION_4,
    });

    // Act
    await filling.done();

    // Assert
    expect(readdirSync(folder)).toStrictEqual([STORE_FILES.sqlite]);
    expect(listOnceIn(sqliteIn(folder))).toStrictEqual({ is: "list", migrations: VERSION_4 });
  });
});

/** The -wal of a file with one row in it, as a dalbo that's killed leaves it. */
const walIn = (folder: Parameters<typeof sqliteIn>[0]) => {
  mkdirSync(folder);
  const old = join(scratchFolder().folder, "old.sqlite");
  using held = new DatabaseSync(old);
  held.exec("PRAGMA journal_mode = WAL; CREATE TABLE old (x); INSERT INTO old VALUES (1);");
  copyFileSync(`${old}-wal`, `${sqliteIn(folder)}-wal`);
};

describe("a lost SQLite file's own -wal, still beside it (slice-033d2)", () => {
  it.each([
    { what: "facts copy", built: (folder: StoreFolder) => facts.fillSqlite(folder, AUTHOR) },
    {
      what: "facts import",
      built: async (folder: StoreFolder) => {
        const importing = await facts.importing(folder, configOf("parity", null, newest));
        await facts.make(importing.store.folder, "sqlite", AUTHOR);
        return importing;
      },
    },
  ])("is set aside and kept, and isn't written over the new one of $what", async ({ built }) => {
    // Arrange
    const folder = storeFolder();
    walIn(folder);
    const wal = readFileSync(`${sqliteIn(folder)}-wal`);
    const placing = await built(folder);

    // Act
    await placing.done();

    // Assert
    const list = listOnceIn(sqliteIn(folder));
    expect(list).toStrictEqual({ is: "list", migrations: VERSION_4 });
    const aside = readdirSync(folder).filter((name) => /-aside-.+-wal$/u.test(name));
    expect(aside.map((name) => readFileSync(join(folder, name)))).toStrictEqual([wal]);
  });

  it("leaves the new one whole after a dalbo that has the old one open closes it", async () => {
    // Arrange
    const folder = storeFolder();
    mkdirSync(folder, { recursive: true });
    const held = new DatabaseSync(sqliteIn(folder));
    held.exec("PRAGMA journal_mode = WAL; CREATE TABLE old (x); INSERT INTO old VALUES (1);");
    renameSync(sqliteIn(folder), `${sqliteIn(folder)}-aside`);
    const filling = await facts.fillSqlite(folder, AUTHOR);

    // Act
    await filling.done();
    held.close();

    // Assert
    const list = listOnceIn(sqliteIn(folder));
    expect(list).toStrictEqual({ is: "list", migrations: VERSION_4 });
  });
});

describe("the JSON store's folder made (slice-003a3, Design 6)", () => {
  it("makes it under the root the judged config names, there from then on, and again changes nothing", async () => {
    // Arrange
    const folder = storeFolder();
    const root = jsonRootSchema.parse(join(folder, "records"));
    const config = jsonConfigAt(root);
    await facts.writeConfig(folder, config);
    const look = await facts.look(folder);
    expect(look[JSONL_FS]).toBe("absent");

    // Act, Assert
    await expect(facts.makeJson(madeStoreOf(folder, config))).resolves.toStrictEqual({
      root,
      made: true,
    });
    const seen = await facts.look(folder);
    expect(seen[JSONL_FS]).toBe("there");
    await expect(facts.makeJson(madeStoreOf(folder, config))).resolves.toStrictEqual({
      root,
      made: false,
    });
    expect(readdirSync(join(root, "store"))).toStrictEqual([]);
  });

  it("is refused where no config names a root", async () => {
    // Arrange
    const folder = storeFolder();

    // Act, Assert
    await expect(facts.makeJson(madeStoreOf(folder, null))).rejects.toThrow(
      "only at a root a config names",
    );
  });
});
