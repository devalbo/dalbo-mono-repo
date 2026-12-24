import { type ShownWords, shownWords } from "dalbo-brands";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { create, type VirtualFileSystem } from "node:vfs";
import { afterEach, describe, expect, it } from "vitest";
import { backupPathSchema } from "#src/facts/layout/backup.ts";
import { rebuildingIn } from "#src/facts/layout/rebuild.ts";
import { timestampSchema, storeFolderSchema, fileTextSchema, filePathSchema } from "dalbo-facts";
import { type RebuiltStore, reviewHashSchema, type Steps } from "#src/facts/migrating/steps.ts";
import { callNumberSchema, StoppingProvider } from "./stoppingProvider.ts";

/**
 * slice-022a, Design 2 in memory: `rebuild.ts`'s moves, the port's Node side, stopped at each of its
 * writing calls in turn on a `node:vfs` tree. After each stop the store is whole in each place it's
 * found, old or new, never half, and nothing of either is lost; and the next run finishes.
 */

const mounts: VirtualFileSystem[] = [];

afterEach(() => {
  for (const mount of mounts.splice(0)) mount.unmount();
});

type OwnFile = "dalbo-db.sqlite-wal" | "dalbo-db.sqlite" | "dalbo-db-evolu/authors/devalbo.secret";

/** A store's own files, as `rebuild.ts` moves them: SQLite's file and its log, Evolu's folder. */
const OWN: Readonly<Record<RebuiltStore, readonly OwnFile[]>> = {
  sqlite: ["dalbo-db.sqlite-wal", "dalbo-db.sqlite"],
  evolu: ["dalbo-db-evolu/authors/devalbo.secret"],
};

const STEPS: Steps = {
  madeAt: timestampSchema.parse("2026-12-16T00:00:00.000Z"),
  hash: reviewHashSchema.parse("0123456789ab"),
  stores: ["sqlite", "evolu"],
  rebuilt: [],
  moving: null,
};

/** A folder in memory with `store`'s old files, its new ones being built, and the first run's files. */
const folderWith = async (store: RebuiltStore) => {
  const provider = new StoppingProvider();
  const mount = create(provider);
  mount.mount();
  mounts.push(mount);
  const home = join(mount.mountPoint, "home");
  const folder = storeFolderSchema.parse(join(home, "store"));
  const importing = filePathSchema.parse(join(folder, "dalbo-store-importing"));
  for (const [at, word] of [
    [folder, "old"],
    [importing, "new"],
  ] as const) {
    for (const name of OWN[store]) {
      mkdirSync(join(at, name, ".."), { recursive: true });
      writeFileSync(join(at, name), word);
    }
  }
  writeFileSync(join(folder, "dalbo-store.json"), "the config");
  // node:vfs at 26.14.0 writes a Buffer and refuses a bare Uint8Array: the zips given as Buffers.
  const made = {
    oldZip: Buffer.from("old zip"),
    newZip: Buffer.from("new zip"),
    review: fileTextSchema.parse("r"),
  };
  await rebuildingIn(folder).write({ ...made, steps: STEPS });
  const aside = backupPathSchema.parse(join(home, "backups", "aside"));
  const moves = () => rebuildingIn(folder).moves({ store, aside });
  return { provider, folder, importing, aside, moves };
};

type Places = Pick<Awaited<ReturnType<typeof folderWith>>, "folder" | "importing" | "aside">;

/** What's in `at` of the store's own files: all old, all new, none, or a mix. */
const wholeAt = (at: Places[keyof Places], store: RebuiltStore) => {
  const words = new Set(
    OWN[store].map((name) =>
      existsSync(join(at, name)) ? readFileSync(join(at, name), "utf8") : "none",
    ),
  );
  return words.size === 1 ? [...words].join("") : `half (${[...words].toSorted().join(", ")})`;
};

/** Each of the store's files not found where it may be: old in the folder or aside, new in importing or the folder. */
const lostIn = (places: Places, store: RebuiltStore) =>
  OWN[store].flatMap((name) => {
    const at = (where: Places[keyof Places]) =>
      existsSync(join(where, name)) ? readFileSync(join(where, name), "utf8") : "none";
    const old = [at(places.folder), at(places.aside)].includes("old");
    const fresh = [at(places.importing), at(places.folder)].includes("new");
    return [...(old ? [] : [`old ${name}`]), ...(fresh ? [] : [`new ${name}`])];
  });

/** How a stop left the folder: where the old store is, and the new one. */
const outcomeOf = (places: Places, store: RebuiltStore) =>
  `folder ${wholeAt(places.folder, store)}, aside ${wholeAt(places.aside, store)}, importing ${wholeAt(places.importing, store)}`;

/** A stop's outcome, by where the old store and the new are. */
const namedOf = (places: Places, store: RebuiltStore) => {
  const [folder, importing] = [wholeAt(places.folder, store), wholeAt(places.importing, store)];
  if (folder === "old") return "the old store";
  return folder === "new" && importing === "none" ? "the new store" : "partway";
};

/**
 * Each writing call's outcome when the moves stop there, in order: the old store until one of its
 * files has gone aside, partway while it's split (refused `STORE_PARTWAY` by `steps.json`'s
 * `moving`, finished by the next run), the new store once its last file is in. Fewer calls than
 * these, or others, and the test fails: a seam moved from under it.
 */
const EXPECTED = {
  sqlite: [
    "mkdir backups/aside: the old store",
    "open aside/dalbo-store.json: the old store",
    "open aside/old.zip: the old store",
    "open aside/new.zip: the old store",
    "rename store/dalbo-db.sqlite-wal: the old store",
    "rename store/dalbo-db.sqlite: partway",
    "rename dalbo-store-importing/dalbo-db.sqlite-wal: partway",
    "rename dalbo-store-importing/dalbo-db.sqlite: partway",
    "rmdir store/dalbo-store-importing: the new store",
  ],
  evolu: [
    "mkdir backups/aside: the old store",
    "open aside/dalbo-store.json: the old store",
    "open aside/old.zip: the old store",
    "open aside/new.zip: the old store",
    "rename store/dalbo-db-evolu: the old store",
    "rename dalbo-store-importing/dalbo-db-evolu: partway",
    "rmdir store/dalbo-store-importing: the new store",
  ],
};

describe.each(["sqlite", "evolu"] as const)(
  "slice-022a, Design 2: %s's moves stopped at each writing call",
  (store) => {
    it("each stop's outcome named; never old and new mixed, nothing lost; the next run finishes", async () => {
      // Arrange
      const clean = await folderWith(store);
      clean.provider.stopAt(null);
      await clean.moves();
      const calls = [...clean.provider.writes];
      const table: ShownWords[] = [];

      // Act, Assert
      for (const [index, call] of calls.entries()) {
        const run = await folderWith(store);
        run.provider.stopAt(callNumberSchema.parse(index + 1));
        await expect(run.moves(), call).rejects.toThrow("stopped");
        table.push(shownWords(`${call}: ${namedOf(run, store)}`));
        expect(outcomeOf(run, store), call).not.toMatch(/half \([^)]*new[^)]*old[^)]*\)/u);
        expect(lostIn(run, store), call).toEqual([]);
        run.provider.stopAt(null);
        await run.moves();
        expect(outcomeOf(run, store), `the run after ${call}`).toBe(
          "folder new, aside old, importing none",
        );
      }
      expect(table).toEqual(EXPECTED[store]);
    });
  },
);
