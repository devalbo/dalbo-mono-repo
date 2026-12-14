import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { backupPathSchema } from "../../../../src/facts/layout/backup.ts";
import { MIGRATING, rebuildingIn } from "../../../../src/facts/layout/rebuild.ts";
import { timestampSchema } from "../../../../src/facts/kinds/brands.ts";
import { reviewHashSchema, type Steps } from "../../../../src/facts/migrating/steps.ts";
import { storeFolderSchema } from "../../../../src/facts/storeWhere.ts";

/** A rebuild's folder and its moves (slice-003a2a, implementation 5; G11). */

const folders: string[] = [];

afterEach(async () => {
  await Promise.all(
    folders.splice(0).map((folder) => rm(folder, { recursive: true, force: true })),
  );
});

/** A store folder with a SQLite file, an Evolu folder and a config, beside a `backups/` to be. */
const storeFolder = async () => {
  const parent = await mkdtemp(join(tmpdir(), "dalbo-rebuild-"));
  folders.push(parent);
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
  review: "# The migration's review\n",
  steps: STEPS,
};

/** A store built in `dalbo-store-importing/`, as `facts import`'s build leaves it. */
const built = async (folder: string) => {
  const importing = join(folder, "dalbo-store-importing");
  await mkdir(join(importing, "dalbo-db-evolu"), { recursive: true });
  await writeFile(join(importing, "dalbo-db.sqlite"), "new sqlite");
  await writeFile(join(importing, "dalbo-db-evolu", "new"), "new evolu");
};

const text = (path: string) => readFile(path, "utf8");

describe("a rebuild's files", () => {
  it("writes the four files new, reads its steps and zips back, and removes them", async () => {
    const { folder } = await storeFolder();
    const rebuilding = rebuildingIn(folder);
    expect([await rebuilding.steps(), await rebuilding.zips()]).toEqual([null, null]);
    await rebuilding.write({ ...MADE, review: "an older review" });
    await rebuilding.write(MADE);
    expect(rebuilding.at).toBe(join(folder, MIGRATING));
    expect(await text(join(rebuilding.at, "review.md"))).toBe(MADE.review);
    expect(await rebuilding.steps()).toEqual(STEPS);
    expect(await rebuilding.zips()).toEqual({ oldZip: MADE.oldZip, newZip: MADE.newZip });
    const rebuilt = [{ store: "sqlite", aside: "backups/aside" }] as const;
    await rebuilding.writeSteps({ ...STEPS, rebuilt });
    expect((await rebuilding.steps())?.rebuilt).toEqual(rebuilt);
    await rebuilding.remove();
    expect(existsSync(rebuilding.at)).toBe(false);
  });

  it("names the folder an old store goes to as a backup's, free from the time given", async () => {
    const { folder } = await storeFolder();
    const of = { repo: "dalbo-mono-repo", id: null, store: "sqlite" } as const;
    expect(rebuildingIn(folder).aside(of, Date.parse("2026-12-14T09:00:00.000Z"))).toBe(
      join(folder, "..", "backups", "dalbo-mono-repo-sqlite-2026-12-14T09-00-00Z"),
    );
  });

  it("reads no zips when one is gone", async () => {
    const { folder } = await storeFolder();
    const rebuilding = rebuildingIn(folder);
    await rebuilding.write(MADE);
    await rm(join(rebuilding.at, "new.zip"));
    expect(await rebuilding.zips()).toBeNull();
  });
});

describe("a rebuild's moves", () => {
  it("puts SQLite's old files aside with the config and both zips, then the new one in", async () => {
    const { folder, aside } = await storeFolder();
    await built(folder);
    const rebuilding = rebuildingIn(folder);
    await rebuilding.write(MADE);
    await rebuilding.moves({ store: "sqlite", aside });
    expect(await text(join(aside, "dalbo-db.sqlite"))).toBe("old sqlite");
    expect(await text(join(aside, "dalbo-db.sqlite-wal"))).toBe("old wal");
    expect(await text(join(aside, "dalbo-store.json"))).toBe("the config as it stood");
    expect([await text(join(aside, "old.zip")), await text(join(aside, "new.zip"))]).toEqual([
      "old",
      "new",
    ]);
    expect(await text(join(folder, "dalbo-db.sqlite"))).toBe("new sqlite");
    expect(existsSync(join(folder, "dalbo-db.sqlite-wal"))).toBe(false);
    expect(existsSync(join(folder, "dalbo-store-importing"))).toBe(false);
    expect(await text(join(folder, "dalbo-db-evolu", "authors", "devalbo.secret"))).toBe(
      "old secret",
    );
  });

  it("puts Evolu's old folder aside, then the new one in", async () => {
    const { folder, aside } = await storeFolder();
    await built(folder);
    await rebuildingIn(folder).moves({ store: "evolu", aside });
    expect(await text(join(aside, "dalbo-db-evolu", "authors", "devalbo.secret"))).toBe(
      "old secret",
    );
    expect(await text(join(folder, "dalbo-db-evolu", "new"))).toBe("new evolu");
    expect(await text(join(folder, "dalbo-db.sqlite"))).toBe("old sqlite");
  });
});

describe("a rebuild's moves, stopped between them (G11)", () => {
  it("stopped between the moves, the old store out and the new not in, makes those left", async () => {
    const { folder, aside } = await storeFolder();
    await built(folder);
    let renames = 0;
    const failingSecond = async (from: string, to: string) => {
      renames += 1;
      if (renames === 2) throw new Error("the power went");
      await rename(from, to);
    };
    await expect(
      rebuildingIn(folder, failingSecond).moves({ store: "evolu", aside }),
    ).rejects.toThrow("the power went");
    expect([
      existsSync(join(folder, "dalbo-db-evolu")),
      existsSync(join(aside, "dalbo-db-evolu")),
    ]).toEqual([false, true]);
    await rebuildingIn(folder).moves({ store: "evolu", aside });
    expect(await text(join(folder, "dalbo-db-evolu", "new"))).toBe("new evolu");
    expect(await text(join(aside, "dalbo-db-evolu", "authors", "devalbo.secret"))).toBe(
      "old secret",
    );
  });
});
