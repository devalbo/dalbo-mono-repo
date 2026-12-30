import { VERSION_1, VERSION_2 } from "dalbo-store-sqlite/shared-test";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { create, type VirtualFileSystem } from "node:vfs";
import type { Facts } from "#src/adapters/folderPorts.ts";
import { readConfig } from "#src/facts/layout/configRead.ts";
import { writeConfig, importingInto } from "#src/facts/layout/make.ts";
import { rebuildingIn } from "#src/facts/layout/rebuild.ts";
import { JSONL_FS, STORE_FILES, type StoreFolder, storeFolderSchema } from "dalbo-facts";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { FAKE_REPO } from "#tests/helpers/fakeLayout.ts";
import { configOf, type FolderSeen, listOf } from "#tests/helpers/storeConfigs.ts";
import { StoppingProvider } from "./stoppingProvider.ts";

/**
 * `facts migrate`'s runs on a `node:vfs` tree (slice-022a, Design 2): the fake's ports, but those that
 * change the store folder made real on the tree, so a stop at any writing call is the rebuild's own.
 * Real: `rebuilding` (`rebuild.ts`), `writeConfig`, `importing`'s folder. Given as taken (Design 2,
 * "what's outside the layer"): SQLite's own writing of the new store, a marked file put uncounted;
 * and `look`'s reading of SQLite, by that mark, the config and every file's being there read for real.
 */

/** What a store's own files say, standing for SQLite's contents: the old store or the new. */
type Mark = "old" | "new";

const SQLITE_FILES = [STORE_FILES.sqlite, `${STORE_FILES.sqlite}-wal`];
const EVOLU_SECRET = join(STORE_FILES.evolu, "authors", "devalbo.secret");

/** A store's files written in `at`, each marked: both stores', or `only` one's. */
const storesIn = (
  at: Parameters<typeof join>[0],
  mark: Mark,
  only: "sqlite" | "evolu" | null,
): void => {
  mkdirSync(join(at, STORE_FILES.evolu, "authors"), { recursive: true });
  if (only !== "evolu") for (const name of SQLITE_FILES) writeFileSync(join(at, name), mark);
  if (only !== "sqlite") writeFileSync(join(at, EVOLU_SECRET), mark);
};

/** A version-1 pair's folder on a mounted tree; `mount` to unmount once done. */
export interface Tree {
  readonly mount: VirtualFileSystem;
  readonly provider: StoppingProvider;
  readonly folder: StoreFolder;
}

export const treeOf = (): Tree => {
  const provider = new StoppingProvider();
  const mount = create(provider);
  mount.mount();
  const folder = storeFolderSchema.parse(join(mount.mountPoint, "home", "store"));
  storesIn(folder, "old", null);
  writeFileSync(join(folder, STORE_FILES.config), JSON.stringify(configOf("parity", FAKE_REPO)));
  return { mount, provider, folder };
};

const markOf = (path: Parameters<typeof join>[0]) =>
  existsSync(path) ? readFileSync(path, "utf8") : null;

/** What `look` finds on the tree: the config read, SQLite's version by its mark, Evolu's folder there or not. */
export const seenOn = ({ folder }: Tree): FolderSeen => {
  const sqlite = markOf(join(folder, STORE_FILES.sqlite));
  return {
    config: readConfig(markOf(join(folder, STORE_FILES.config))),
    sqlite: sqlite === null ? "absent" : "there",
    list: listOf(sqlite === "new" ? VERSION_2 : VERSION_1),
    evolu: existsSync(join(folder, STORE_FILES.evolu)) ? "there" : "absent",
    [JSONL_FS]: "absent",
  };
};

/** The fake, its folder ports on the tree: whatever folder a command names, the tree's is used. */
export const onTree = (fake: Fake, tree: Tree): Fake => {
  const facts: Facts = {
    ...fake.ctx.facts,
    look: () => Promise.resolve(seenOn(tree)),
    sqliteList: () => Promise.resolve(seenOn(tree).list ?? { is: "no-file" }),
    rebuilding: () => {
      const real = rebuildingIn(tree.folder);
      // node:vfs at 26.14.0 writes a Buffer and refuses a bare Uint8Array: the same bytes, as Buffers.
      const write: typeof real.write = (made) =>
        real.write({ ...made, oldZip: Buffer.from(made.oldZip), newZip: Buffer.from(made.newZip) });
      return { ...real, write };
    },
    writeConfig: (_folder, config) => writeConfig(tree.folder, config),
    importing: () => importingInto(tree.folder, null),
    make: (folder, store, author) => {
      if (!folder.endsWith(STORE_FILES.importing))
        return fake.ctx.facts.make(folder, store, author);
      const at = join(tree.folder, STORE_FILES.importing);
      tree.provider.uncounted(() => {
        storesIn(at, "new", store);
      });
      return fake.ctx.facts.make(folder, store, author);
    },
  };
  return { ...fake, ctx: { ...fake.ctx, facts } };
};
