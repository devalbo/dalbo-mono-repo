import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { JSONL_FS, repoIdSchema } from "dalbo-facts";
import type { z } from "zod";
import { type Migration, migrationSchema } from "dalbo-store-interface";
import { type StoreId, storeIdSchema } from "#src/facts/layout/config.ts";
import { type ConfigRead, readConfig } from "#src/facts/layout/configRead.ts";
import type { StoreSeen } from "#src/facts/layout/version.ts";
import { configOf, type Held, THIS_REPO, newest } from "#tests/helpers/storeConfigs.ts";

/** What a store's folder is seen to hold, for the tests that judge it (slice-003a2c, Design 1). */

export const REPO = repoIdSchema.parse("a5e9d7879587");
export const idsOf = (...names: readonly z.input<typeof storeIdSchema>[]): readonly StoreId[] =>
  names.map((name) => storeIdSchema.parse(name));
export const PAIR = idsOf("sqlite", "evolu");
export const namesOf = (list: readonly Migration[]): readonly Migration["name"][] =>
  list.map(({ name }) => name);
export const configAs = (stores: Held): ConfigRead =>
  readConfig(JSON.stringify(configOf(stores, THIS_REPO, newest)));

/** A migration after version 1's five, one this dalbo doesn't know. */
export const SIXTH = migrationSchema.parse({ name: "20261213000000_facts", hash: "a".repeat(64) });

/** Version 1's second migration, its fourth or its last. */
export const versionOnes = (which: "second" | "fourth" | "last"): Migration => {
  const migration = VERSION_1[{ second: 1, fourth: 3, last: 4 }[which]];
  if (migration === undefined) throw new Error("version 1 has five migrations");
  return migration;
};

/** A pair set up at version 1, both there; each test changes what it's about. */
export const seenWith = (over: Partial<StoreSeen>): StoreSeen => ({
  config: configAs("parity"),
  sqlite: "there",
  evolu: "there",
  [JSONL_FS]: "absent",
  ...over,
});

/** A pair's config with each store's version set to `claim`. */
export const claiming = (claim: Migration): ConfigRead => {
  const text = JSON.stringify(configOf("parity", THIS_REPO, newest));
  const last = JSON.stringify(versionOnes("last"));
  return readConfig(text.replaceAll(last, JSON.stringify(claim)));
};
