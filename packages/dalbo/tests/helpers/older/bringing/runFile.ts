import { type DatabaseStore, type StoreFolder, timestampSchema } from "dalbo-facts";
import { DALBO_SQLITE, knownMigrations } from "dalbo-store-sqlite";
import { migrateFileFor } from "#src/adapters/node/migrating/migrateFile.ts";
import type { KeptRun } from "#src/facts/migrating/migrateKept.ts";
import type { Rewriter } from "#src/facts/migrating/rewrite.ts";

/** What a run of `facts migrate` over one real store keeps, in its real file (slice-062h, Design 3). */

const KNOWN = knownMigrations(DALBO_SQLITE.migrations);
export const RUN_FILE = migrateFileFor(KNOWN);

/** `store` brought to this dalbo's newest, and no rows yet. */
export const keptFor = (
  store: DatabaseStore,
  { runner, migration, labelsBlob }: Rewriter,
): KeptRun => ({
  runner,
  migration,
  labelsBlob,
  at: timestampSchema.parse("2026-12-30T17:20:00.000Z"),
  to: KNOWN.slice(-1).map(({ name: version }) => ({ store, version })),
  lost: [],
  rows: [],
});

/** What a run that stopped kept in `folder`; refused where there's none. */
export const keptAt = async (folder: StoreFolder): Promise<KeptRun> => {
  const left = await RUN_FILE.left(folder);
  if (left.is !== "left") throw new Error(`nothing kept that can be gone by: ${left.is}`);
  return left.kept;
};
