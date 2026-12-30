import { existsSync } from "node:fs";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { type BackupOf, backupPathSchema } from "#src/facts/layout/backup.ts";
import { MIGRATING, type Rename, rebuildingIn } from "#src/facts/layout/rebuild.ts";
import {
  timestampSchema,
  storeFolderSchema,
  fileTextSchema,
  type StoreFolder,
  repoSchema,
} from "dalbo-facts";
import { reviewHashSchema, type Steps, stepsSchema } from "#src/facts/migrating/steps.ts";
import { tempFolder } from "dalbo-vitest-preset";

/** A rebuild's folder and its moves (slice-003a2a, implementation 5; G11). */

/** A store folder with a SQLite file, an Evolu folder and a config, beside a `backups/` to be. */
const storeFolder = async () => {
  const parent = tempFolder("dalbo-rebuild-");
  const folder = storeFolderSchema.parse(join(parent, "store"));
  await mkdir(join(folder, "dalbo-db-evolu", "authors"), { recursive: true });
  await writeFile(join(folder, "dalbo-db.sqlite"), "old sqlite");
  await writeFile(join(folder, "dalbo-db.sqlite-wal"), "old wal");
  await writeFile(join(folder, "dalbo-db-evolu", "authors", "devalbo.secret"), "old secret");
  await writeFile(join(folder, "dalbo-store.json"), "the config as it stood");
  return { folder, aside: backupPathSchema.parse(join(parent, "backups", "aside")) };
};

const STEPS: Steps = {
  madeAt: timestampSchema.parse("2026-12-14T09:00:00.000Z"),
  hash: reviewHashSchema.parse("0123456789ab"),
  stores: ["sqlite", "evolu"],
  rebuilt: [],
  moving: null,
};

const MADE = {
  oldZip: new TextEncoder().encode("old"),
  newZip: new TextEncoder().encode("new"),
  review: fileTextSchema.parse("# The migration's review\n"),
  steps: STEPS,
};

/** A store built in `dalbo-store-importing/`, as `facts import`'s build leaves it. */
const built = async (folder: StoreFolder) => {
  const importing = join(folder, "dalbo-store-importing");
  await mkdir(join(importing, "dalbo-db-evolu"), { recursive: true });
  await writeFile(join(importing, "dalbo-db.sqlite"), "new sqlite");
  await writeFile(join(importing, "dalbo-db-evolu", "new"), "new evolu");
};

const text = (path: Parameters<typeof readFile>[0]) => readFile(path, "utf8");

/** The texts of the files `names` in `folder`, in order. */
const textsIn = (
  folder: Parameters<typeof join>[0],
  ...names: readonly Parameters<typeof join>[0][]
) => Promise.all(names.map((name) => text(join(folder, name))));

describe("a rebuild's files", () => {
  it("writes the four files new, reads its steps and zips back, and removes them", async () => {
    // Arrange
    const { folder } = await storeFolder();
    const rebuilding = rebuildingIn(folder);

    // Act, Assert
    const steps = await rebuilding.steps();
    const zips = await rebuilding.zips();
    expect([steps, zips]).toStrictEqual([null, null]);

    // Act
    await rebuilding.write({ ...MADE, review: fileTextSchema.parse("an older review") });
    await rebuilding.write(MADE);

    // Assert
    const review = await text(join(rebuilding.at, "review.md"));
    expect([rebuilding.at, review]).toStrictEqual([join(folder, MIGRATING), MADE.review]);
    const all = await Promise.all([rebuilding.steps(), rebuilding.zips()]);
    expect(all).toStrictEqual([STEPS, { oldZip: MADE.oldZip, newZip: MADE.newZip }]);

    // Arrange
    const { rebuilt } = stepsSchema.parse({
      ...STEPS,
      rebuilt: [{ store: "sqlite", aside: "backups/aside" }],
    });

    // Act
    await rebuilding.writeSteps({ ...STEPS, rebuilt });

    // Assert
    const after = await rebuilding.steps();
    expect(after?.rebuilt).toStrictEqual(rebuilt);

    // Act
    await rebuilding.remove();

    // Assert
    expect(existsSync(rebuilding.at)).toBe(false);
  });
});

describe("a rebuild's folder for an old store, and its zips", () => {
  it("names the folder an old store goes to as a backup's, free from the time given", async () => {
    // Arrange
    const { folder } = await storeFolder();
    const of: BackupOf = {
      repo: repoSchema.parse("dalbo-mono-repo"),
      id: null,
      store: "sqlite",
    };

    // Act, Assert
    expect(rebuildingIn(folder).aside(of, Date.parse("2026-12-14T09:00:00.000Z"))).toBe(
      join(folder, "..", "backups", "dalbo-mono-repo-sqlite-2026-12-14T09-00-00Z"),
    );
  });

  it("reads no zips when one is gone", async () => {
    // Arrange
    const { folder } = await storeFolder();
    const rebuilding = rebuildingIn(folder);
    await rebuilding.write(MADE);
    await rm(join(rebuilding.at, "new.zip"));

    // Act, Assert
    await expect(rebuilding.zips()).resolves.toBeNull();
  });
});

describe("a rebuild's moves", () => {
  it("puts SQLite's old files aside with the config and both zips, then the new one in", async () => {
    // Arrange
    const { folder, aside } = await storeFolder();
    await built(folder);
    const rebuilding = rebuildingIn(folder);
    await rebuilding.write(MADE);

    // Act
    await rebuilding.moves({ store: "sqlite", aside });

    // Assert
    const sqlite = await textsIn(aside, "dalbo-db.sqlite", "dalbo-db.sqlite-wal");
    expect(sqlite).toStrictEqual(["old sqlite", "old wal"]);
    const beside = await textsIn(aside, "dalbo-store.json", "old.zip", "new.zip");
    expect(beside).toStrictEqual(["the config as it stood", "old", "new"]);
    const here = await textsIn(folder, "dalbo-db.sqlite", "dalbo-db-evolu/authors/devalbo.secret");
    expect(here).toStrictEqual(["new sqlite", "old secret"]);
    expect(existsSync(join(folder, "dalbo-db.sqlite-wal"))).toBe(false);
    expect(existsSync(join(folder, "dalbo-store-importing"))).toBe(false);
  });

  it("puts Evolu's old folder aside, then the new one in", async () => {
    // Arrange
    const { folder, aside } = await storeFolder();
    await built(folder);

    // Act
    await rebuildingIn(folder).moves({ store: "evolu", aside });

    // Assert
    await expect(text(join(aside, "dalbo-db-evolu", "authors", "devalbo.secret"))).resolves.toBe(
      "old secret",
    );
    await expect(text(join(folder, "dalbo-db-evolu", "new"))).resolves.toBe("new evolu");
    await expect(text(join(folder, "dalbo-db.sqlite"))).resolves.toBe("old sqlite");
  });
});

describe("a rebuild's moves, stopped between them (G11)", () => {
  it("stopped between the moves, the old store out and the new not in, makes those left", async () => {
    // Arrange
    const { folder, aside } = await storeFolder();
    await built(folder);
    const failingSecond = vi
      .fn<Rename>(rename)
      .mockImplementationOnce(rename)
      .mockRejectedValueOnce(new Error("the power went"));

    // Act, Assert
    await expect(
      rebuildingIn(folder, failingSecond).moves({ store: "evolu", aside }),
    ).rejects.toThrow("the power went");
    expect([
      existsSync(join(folder, "dalbo-db-evolu")),
      existsSync(join(aside, "dalbo-db-evolu")),
    ]).toStrictEqual([false, true]);

    // Act
    await rebuildingIn(folder).moves({ store: "evolu", aside });

    // Assert
    await expect(text(join(folder, "dalbo-db-evolu", "new"))).resolves.toBe("new evolu");
    await expect(text(join(aside, "dalbo-db-evolu", "authors", "devalbo.secret"))).resolves.toBe(
      "old secret",
    );
  });
});
