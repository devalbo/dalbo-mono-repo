import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import type { StoreConfig } from "#src/facts/layout/config.ts";
import { readConfig } from "#src/facts/layout/configRead.ts";
import type { StoreSeen } from "#src/facts/layout/version.ts";
import { cli } from "#tests/helpers/cli.ts";
import { type FakeOptions, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { configOf, FAKE_REPO, type FolderSeen, newest } from "#tests/helpers/storeConfigs.ts";
import { type HeldStore, JSONL_FS, repoIdSchema, repoSchema, storeFolderSchema } from "dalbo-facts";
import { shownWords } from "dalbo-brands";
import type { Under } from "#src/commands/store/migrating/under.ts";

const BACKUP = "/home/me/.local/share/dalbo/backups/dalbo-mono-repo-0123456789ab";

const FOURTH = VERSION_1.at(3);

/** The config, with each of `older` at version 1's fourth migration. */
const behind = (config: StoreConfig, older: readonly HeldStore[]): StoreConfig => ({
  ...config,
  stores: config.stores.map((entry) =>
    entry.type !== "parity" && older.includes(entry.type) && FOURTH !== undefined
      ? { ...entry, version: FOURTH }
      : entry,
  ),
});

/** The pair's, so. */
const pairWith = (older: readonly HeldStore[]): StoreConfig =>
  behind(configOf("parity", FAKE_REPO, newest), older);

const seenWith = (older: readonly HeldStore[]): StoreSeen => ({
  config: readConfig(JSON.stringify(pairWith(older))),
  sqlite: "there",
  evolu: "there",
  [JSONL_FS]: "absent",
});

/** Where a folder is judged, and for whom. */
const WHERE: Under["where"] = {
  folder: storeFolderSchema.parse("/store"),
  repo: repoIdSchema.parse(FAKE_REPO.id),
  asMe: shownWords("--author cl-vk7"),
  repoName: repoSchema.parse(FAKE_REPO.name),
  now: () => 0,
};

/** What a run left: the fake it ran on, its exit code, what it printed. */
interface Ran {
  readonly fake: ReturnType<typeof fakeContext>;
  readonly code: Awaited<ReturnType<typeof cli>>["code"];
  readonly words: ReturnType<typeof joined>;
}
const joined = ({ printed }: Awaited<ReturnType<typeof cli>>) => printed.join("\n");

const migrated = async (seen: FolderSeen, more: FakeOptions): Promise<Ran> => {
  const fake = fakeContext({
    files: workspaceFiles("dalbo-mono-repo"),
    author: "cl-vk7",
    seen,
    ...more,
  });
  const done = await cli(fake, "facts", "migrate");
  return { fake, code: done.code, words: joined(done) };
};

const SQLITE_OLDER = seenWith(["sqlite"]);

const EVOLU_OLDER = seenWith(["evolu"]);

const TRIO = behind(configOf("trio", FAKE_REPO, newest), [JSONL_FS]);
/** The three stores, the JSON store alone behind. */
const JSON_OLDER: StoreSeen = {
  config: readConfig(JSON.stringify(TRIO)),
  sqlite: "there",
  evolu: "there",
  [JSONL_FS]: "there",
};

export {
  WHERE,
  BACKUP,
  behind,
  pairWith,
  seenWith,
  migrated,
  SQLITE_OLDER,
  EVOLU_OLDER,
  JSON_OLDER,
};
