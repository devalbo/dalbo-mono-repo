import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  type Agent,
  type DatabaseStore,
  type JsonRoot,
  JSONL_FS,
  type Rewrite,
  STORE_FILES,
  type StoreFolder,
  storeFolderSchema,
  timestampSchema,
} from "dalbo-facts";
import { DALBO_SQLITE, knownMigrations } from "dalbo-store-sqlite";
import { jsonToMigrate, storesToMigrate } from "#src/adapters/node/migrating/storesToMigrate.ts";
import { migrateFileFor } from "#src/adapters/node/migrating/migrateFile.ts";
import type { BackupPath } from "#src/facts/layout/backup.ts";
import type { PagesKeeping, StoreToMigrate } from "#src/facts/layout/keeping.ts";
import type { Making } from "#src/facts/layout/make.ts";
import type { KeptRun } from "#src/facts/migrating/migrateKept.ts";
import { checkedRowsIn } from "#src/facts/migrating/readOld.ts";
import type { Rewriter } from "#src/facts/migrating/rewrite.ts";
import { broughtInOrder } from "#src/facts/migrating/workedOut/broughtInOrder.ts";
import {
  type MigratePlan,
  migratePlan,
  type PlannedFrom,
} from "#src/facts/migrating/workedOut/migratePlan.ts";

/** One real store brought up as a run of `facts migrate` brings it, with no config and no backup of its own (slice-062h, Design 3). */

const KNOWN = knownMigrations(DALBO_SQLITE.migrations);
export const RUN_FILE = migrateFileFor(KNOWN);
const nothing = (): Promise<void> => Promise.resolve();

/** What came of it: whose part was opened or made, and each old id's new one. */
export interface RanOver extends Pick<Rewrite, "ids"> {
  readonly authors: readonly Agent[];
}

const planned = async (from: PlannedFrom): Promise<MigratePlan> => {
  const plan = await migratePlan(from);
  if (plan.is !== "plan") throw new Error("one store has no row as two authors'");
  return plan;
};

const ranOver = async (
  one: StoreToMigrate,
  from: Omit<PlannedFrom, "stores">,
  keeps: {
    readonly keep: (plan: MigratePlan) => Promise<void>;
    readonly forget: () => Promise<void>;
  },
): Promise<RanOver> => {
  const plan = await planned({ stores: [one], ...from });
  const brought = await broughtInOrder(
    plan,
    { runner: from.by.runner, older: new Set([one.store]) },
    {
      keep: () => keeps.keep(plan),
      forget: keeps.forget,
      backUp: nothing,
      fill: nothing,
      version: nothing,
      notes: nothing,
    },
  );
  return { authors: brought.get(one.store) ?? [], ids: plan.hold.ids };
};

/** Who brings it up, and the backup its old rows are in, where an older dalbo's run stopped; null where none did. */
export interface UpFrom {
  readonly by: Rewriter;
  readonly rowsFrom: BackupPath | null;
}

const keptFor = (store: DatabaseStore, { runner, migration, labelsBlob }: Rewriter): KeptRun => ({
  runner,
  migration,
  labelsBlob,
  at: timestampSchema.parse("2026-12-30T17:20:00.000Z"),
  to: KNOWN.slice(-1).map(({ name: version }) => ({ store, version })),
  lost: [],
  rows: [],
});

/** `store` in `folder`, going on from what a run that stopped kept there. */
export const broughtUpIn = async (
  folder: StoreFolder,
  store: DatabaseStore,
  { by, rowsFrom }: UpFrom,
  making: Making,
): Promise<RanOver> => {
  // What's kept has the leave that the folder's config has.
  await writeFile(join(folder, STORE_FILES.config), "", { flag: "a" });
  const left = await RUN_FILE.left(folder);
  const kept = left.is === "left" ? left.kept : null;
  const jsonAt = (): never => {
    throw new Error("a store in a database is asked for");
  };
  const [one] = storesToMigrate({ folder, holds: [store], jsonRoot: null }, { ...making, jsonAt });
  if (one === undefined) throw new Error("the store asked for is given");
  const rows =
    rowsFrom === null
      ? []
      : await checkedRowsIn(making.sqliteIn(storeFolderSchema.parse(rowsFrom)));
  const as = kept ?? by;
  return ranOver(
    one,
    { before: [{ store, rows }], kept: kept?.rows ?? null, by: as },
    {
      keep: ({ found }) => RUN_FILE.keep(folder, { ...keptFor(store, as), rows: found }),
      forget: () => RUN_FILE.forget(folder),
    },
  );
};

/** The JSON store at `root`; one with a line that can't be read is refused, nothing changed. */
export const logsBroughtUp = (
  store: PagesKeeping,
  root: JsonRoot,
  by: Rewriter,
): Promise<RanOver> =>
  ranOver(
    { ...jsonToMigrate(root, () => store), store: JSONL_FS },
    { before: [], kept: null, by },
    { keep: nothing, forget: nothing },
  );
