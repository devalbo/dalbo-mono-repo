import { v1SqliteOf } from "#tests/helpers/older/v1SqliteTables.ts";
import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { NODE_TIMING } from "dalbo-facts/shared-test";
import { cp, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { evoluFolderSchema, openEvoluStore } from "dalbo-store-evolu";
import {
  type Agent,
  type FilePath,
  type RelayAddress,
  type StoreFolder,
  agentSchema,
  STORE_FILES,
  TEN_SECONDS,
  realClock,
} from "dalbo-facts";
import {
  DALBO_SQLITE,
  migrationsFolderSchema,
  makeSqliteStore,
  openSqliteStore,
  sqliteFileSchema,
} from "dalbo-store-sqlite";
import { V1_EVOLU } from "./v1EvoluTables.ts";
import { v1SliceFact, v1SliceStartedFact, v1SliceUpdateFact } from "./v1Facts.ts";
import { tempFolder } from "dalbo-vitest-preset";
import { nodeProcesses } from "#src/adapters/node.ts";

/**
 * A store as version 1 made it (cl-rv1's verification of slice-003a2c, "version 1"), by `v1/`'s
 * schemas, its ids made without the author (slice-003a2a, G10): SQLite at the
 * five migrations named in VERSION_1, never "whatever this code makes less the config", so it stays
 * put when slice-003a2a adds a migration; Evolu's tables as version 1 made them; no dalbo-store.json.
 * Two authors' facts in each, the same facts in both, as a pair that agreed.
 */

/** Version 1's facts, each with its author: what a scenario lists after the store is brought up. */
export const VERSION_1_FACTS = [
  {
    author: agentSchema.parse("devalbo"),
    fact: v1SliceFact({ slice: "slice-001", name: "first", plan: null }),
  },
  {
    author: agentSchema.parse("cl-x"),
    fact: v1SliceFact({ slice: "slice-002", name: "second", plan: null }),
  },
] as const;

/** A migrations folder holding those of version 1's alone, copied from dalbo's own. */
const versionOneMigrations = async (migrations: Pick<typeof VERSION_1, typeof Symbol.iterator>) => {
  const folder = tempFolder("dalbo-version-1-migrations-");
  for (const { name } of migrations) {
    await cp(join(DALBO_SQLITE.migrations, name), join(folder, name), { recursive: true });
  }
  return migrationsFolderSchema.parse(folder);
};

/** A fact and who wrote it, as a store holds it. */
export interface Authored {
  readonly author: Agent;
  readonly fact:
    | ReturnType<typeof v1SliceFact>
    | ReturnType<typeof v1SliceUpdateFact>
    | ReturnType<typeof v1SliceStartedFact>;
}

const authorsOf = (facts: readonly Authored[]) => [...new Set(facts.map((each) => each.author))];

/**
 * Makes `store` (a store's folder) as version 1 did, for the set's kind of store; with `migrations`
 * fewer than five, SQLite as a dalbo before version 1's last migration left it (V22's store); with
 * `facts`, those in place of version 1's two (P2's).
 */
export const makeVersionOne = async (
  store: StoreFolder | FilePath,
  kind: "sqlite" | "evolu" | "parity",
  relay: RelayAddress,
  migrations = VERSION_1.length,
  facts: readonly Authored[] = VERSION_1_FACTS,
): Promise<void> => {
  await mkdir(store, { recursive: true });
  if (kind !== "evolu") {
    const folder = await versionOneMigrations(VERSION_1.slice(0, migrations));
    const schema = v1SqliteOf(folder);
    const file = sqliteFileSchema.parse(join(store, STORE_FILES.sqlite));
    makeSqliteStore(schema, file, TEN_SECONDS, NODE_TIMING);
    for (const author of authorsOf(facts)) {
      const sqlite = openSqliteStore(schema, file, author, TEN_SECONDS, NODE_TIMING);
      await sqlite.write(facts.filter((each) => each.author === author).map((each) => each.fact));
      await sqlite[Symbol.asyncDispose]();
    }
  }
  if (kind !== "sqlite") {
    for (const author of authorsOf(facts)) {
      const evolu = await openEvoluStore(V1_EVOLU, {
        folder: evoluFolderSchema.parse(join(store, STORE_FILES.evolu)),
        author,
        relay,
        clock: realClock,
        running: nodeProcesses.running,
      });
      await evolu.write(facts.filter((each) => each.author === author).map((each) => each.fact));
      await evolu[Symbol.asyncDispose]();
    }
  }
};
