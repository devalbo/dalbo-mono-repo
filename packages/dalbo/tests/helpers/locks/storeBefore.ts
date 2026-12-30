import { cp, mkdir, readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { NO_REPO_ID } from "#src/commands/storeAccess.ts";
import {
  measureNameSchema,
  type SliceId,
  DEFAULT_LISTS,
  TEN_SECONDS,
  FACTS,
  agentSchema,
} from "dalbo-facts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  migrationsFolderSchema,
  openSqliteStore,
} from "dalbo-store-sqlite";
import { sliceAddedFact, NODE_TIMING } from "dalbo-facts/shared-test";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";

/** The last migration before slice-033a's: named, so the store is as old whatever has come since. */
const LAST_BEFORE = "20261220162356_facts";

/**
 * SQLite's store in `folder` as a dalbo from before slice-033a made it, its migrations copied to `migrations`: `slice`,
 * and three rows of `measured`, the table that slice's migration makes again. Not set up: `init` does that.
 */
export const storeBefore = async (
  folder: string,
  migrations: string,
  slice: SliceId,
): Promise<void> => {
  await rm(folder, { recursive: true, force: true });
  await mkdir(folder, { recursive: true });
  await cp(DALBO_SQLITE.migrations, migrations, { recursive: true });
  const names = await readdir(migrations);
  for (const name of names) {
    if (/^\d{14}_/u.test(name) && name > LAST_BEFORE) {
      await rm(join(migrations, name), { recursive: true });
    }
  }
  const schema = {
    ...DALBO_SQLITE,
    migrations: migrationsFolderSchema.parse(migrations),
    // A repo's own measure: dalbo's own list had none.
    lists: { ...DEFAULT_LISTS, measures: [measureNameSchema.parse("from-before")] },
  };
  const file = sqliteIn(folder);
  makeSqliteStore(schema, file, TEN_SECONDS, NODE_TIMING);
  await using store = openSqliteStore(
    schema,
    file,
    agentSchema.parse("devalbo"),
    TEN_SECONDS,
    NODE_TIMING,
  );
  const added = sliceAddedFact({ repoId: NO_REPO_ID, sliceId: slice, sliceName: "from before" });
  const measures = ["daily", "hook", "by-hand"].map((measuredBy, at) => ({
    ...FACTS.measured.parse({
      repoId: NO_REPO_ID,
      atTime: added.atTime,
      aboutKind: null,
      aboutId: null,
      measureName: "from-before",
      measuredValue: at,
      measureUnit: "ms",
      measuredBy,
      fromSlikId: null,
      fromSlikNamed: null,
    }),
    type: "measured" as const,
  }));
  await store.write([added, ...measures]);
};
