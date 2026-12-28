import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import type { StoreConfig } from "#src/facts/layout/config.ts";
import { readConfig } from "#src/facts/layout/configRead.ts";
import type { StoreSeen } from "#src/facts/layout/version.ts";
import { cli } from "#tests/helpers/cli.ts";
import { type FakeOptions, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { FAKE_REPO } from "#tests/helpers/fakeLayout.ts";
import { configOf } from "#tests/helpers/storeConfigs.ts";
import { type HeldStore, JSONL_FS } from "dalbo-facts";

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
  behind(configOf("parity", FAKE_REPO), older);

const seenWith = (older: readonly HeldStore[]): StoreSeen => ({
  config: readConfig(JSON.stringify(pairWith(older))),
  sqlite: { migrations: older.includes("sqlite") ? VERSION_1.slice(0, 4) : VERSION_1 },
  evolu: "there",
  [JSONL_FS]: "absent",
});

/** What a run left: the fake it ran on, its exit code, what it printed. */
interface Ran {
  readonly fake: ReturnType<typeof fakeContext>;
  readonly code: Awaited<ReturnType<typeof cli>>["code"];
  readonly words: ReturnType<typeof joined>;
}
const joined = ({ printed }: Awaited<ReturnType<typeof cli>>) => printed.join("\n");

const migrated = async (seen: StoreSeen, more: FakeOptions): Promise<Ran> => {
  const fake = fakeContext({ files: workspaceFiles(), author: "cl-vk7", seen, ...more });
  const done = await cli(fake, "facts", "migrate");
  return { fake, code: done.code, words: joined(done) };
};

const SQLITE_OLDER = seenWith(["sqlite"]);

const EVOLU_OLDER = seenWith(["evolu"]);

export { BACKUP, behind, pairWith, seenWith, migrated, SQLITE_OLDER, EVOLU_OLDER };
