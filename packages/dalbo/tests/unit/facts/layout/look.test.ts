import { keptIn } from "#tests/helpers/sqlite/kept.ts";
import { scratchFolder, snapshot } from "dalbo-facts/shared-test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { besideSqlite, lookAt } from "#src/facts/layout/look.ts";
import {
  type StoreFolder,
  JSON_STORE_FILES,
  JSONL_FS,
  STORE_FILES,
  storeFolderSchema,
} from "dalbo-facts";
import { configOf } from "#tests/helpers/storeConfigs.ts";
import { sqliteIn, VERSION_1, storeWithList } from "dalbo-store-sqlite/shared-test";

/** A store folder of a test's own, empty. */
const storeFolder = () => storeFolderSchema.parse(scratchFolder().folder);

/** Where `name` is, or would be, in `folder`. */
const at = (
  folder: StoreFolder,
  name: (typeof STORE_FILES)[keyof typeof STORE_FILES] | "records",
) => join(folder, name);

/** The trio's config, its JSON store at `root`. */
const trioAt = (root: ReturnType<typeof at>) => {
  const config = configOf("trio");
  const stores = config.stores.map((entry) =>
    entry.type === JSONL_FS ? { ...entry, config: { root } } : entry,
  );
  return { ...config, stores };
};

describe("a store folder, looked at (Design 1)", () => {
  it("is nothing in an empty folder, or one with only the relay and the lock", async () => {
    // Arrange
    const folder = storeFolder();

    // Act, Assert
    expect(await lookAt(folder, keptIn)).toEqual({
      config: { is: "none" },
      sqlite: "absent",
      evolu: "absent",
      [JSONL_FS]: "absent",
    });

    // Arrange
    mkdirSync(at(folder, STORE_FILES.relay));
    writeFileSync(at(folder, STORE_FILES.lock), "");

    // Act, Assert
    expect(await lookAt(folder, keptIn)).toEqual({
      config: { is: "none" },
      sqlite: "absent",
      evolu: "absent",
      [JSONL_FS]: "absent",
    });
  });

  it("reads the config, SQLite's own list and Evolu's folder, changing nothing", async () => {
    // Arrange
    const folder = storeFolder();
    writeFileSync(at(folder, STORE_FILES.config), JSON.stringify(configOf("parity")));
    storeWithList(sqliteIn(folder), VERSION_1.slice(0, 3));
    mkdirSync(at(folder, STORE_FILES.evolu));
    const before = snapshot(folder);

    // Act, Assert
    expect(await lookAt(folder, keptIn)).toEqual({
      config: { is: "read", config: configOf("parity"), repoId: "a5e9d7879587" },
      sqlite: { migrations: VERSION_1.slice(0, 3) },
      evolu: "there",
      [JSONL_FS]: "absent",
    });
    expect(snapshot(folder)).toEqual(before);
  });
});

describe("a store folder that can't be read, looked at (Design 1)", () => {
  it("takes a SQLite file with no list in it as one that lacks every migration (slice-062a)", async () => {
    // Arrange
    const folder = storeFolder();
    writeFileSync(sqliteIn(folder), "");

    // Act
    const seen = await lookAt(folder, keptIn);

    // Assert
    expect(seen.sqlite).toStrictEqual({ migrations: [] });
  });

  it("says SQLite's words for a file it can't read, and a config that's a mistake", async () => {
    // Arrange
    const folder = storeFolder();
    writeFileSync(at(folder, STORE_FILES.config), "{");
    writeFileSync(sqliteIn(folder), "x".repeat(200));

    // Act, Assert
    expect(await lookAt(folder, keptIn)).toEqual({
      config: { is: "invalid", lines: ["the file: isn't JSON"], repoId: null },
      sqlite: {
        unreadable: "file is not a database",
        problem: { is: "sqlite", number: 26 },
        beside: [],
      },
      evolu: "absent",
      [JSONL_FS]: "absent",
    });
  });

  it("throws what isn't a config's absence, as a folder where the config should be", async () => {
    // Arrange
    const folder = storeFolder();
    mkdirSync(at(folder, STORE_FILES.config));

    // Act, Assert
    await expect(lookAt(folder, keptIn)).rejects.toThrow(/EISDIR/u);
  });
});

describe("the JSON store's folder, looked at (slice-003a3, part 4)", () => {
  it("looks for the JSON store's store/ at the root its entry names (slice-003a3, part 4)", async () => {
    // Arrange
    const folder = storeFolder();
    const root = at(folder, "records");
    writeFileSync(at(folder, STORE_FILES.config), JSON.stringify(trioAt(root)));

    // Act, Assert
    expect((await lookAt(folder, keptIn))[JSONL_FS]).toBe("absent");

    // Arrange
    mkdirSync(join(root, JSON_STORE_FILES.store), { recursive: true });

    // Act, Assert
    expect((await lookAt(folder, keptIn))[JSONL_FS]).toBe("there");
  });
});

describe("what SQLite keeps beside its file", () => {
  it("is each that's there, the -shm by itself too", () => {
    // Arrange
    const [both, one] = [storeFolder(), storeFolder()];
    const [wal, shm] = [`${sqliteIn(both)}-wal`, `${sqliteIn(both)}-shm`];
    for (const file of [wal, shm, `${sqliteIn(one)}-shm`]) writeFileSync(file, "");

    // Act, Assert
    expect(besideSqlite(both)).toStrictEqual([wal, shm]);
    expect(besideSqlite(one)).toStrictEqual([`${sqliteIn(one)}-shm`]);
    expect(besideSqlite(storeFolder())).toStrictEqual([]);
  });
});
