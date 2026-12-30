import type { Agent, FactId, HeldStore, OldRow, Timestamp } from "dalbo-facts";
import type { MigrationName } from "dalbo-store-interface";
import type { InFolder } from "#src/adapters/folderPorts.ts";
import { inFolderOf } from "#src/commands/store/refusing/keptWhere.ts";
import type { UnderAll } from "#src/commands/store/migrating/under.ts";
import { inPlaceOf } from "#src/commands/store/migrating/whole/allStand.ts";
import type { RunDone } from "#src/commands/store/migrating/whole/wholeRun.ts";
import type { Backup, BackupPath, Backups } from "#src/facts/layout/backup.ts";
import type { StoreToMigrate, StoreWords } from "#src/facts/layout/keeping.ts";
import { type LeftRow, leftIn } from "./leftIn.ts";

/** What came of a run of `facts migrate`, for the command to say (slice-062h, Design 9). */

/** An older store that was backed up and brought up. */
export interface UpFromBackup {
  readonly is: "brought-up";
  readonly backup: BackupPath;
  /** What a backup of it has in it, by the store's own answer. */
  readonly holds: InFolder["backup"]["holds"];
  readonly added: readonly MigrationName[];
  /** Whose part of it was opened or made, where each author has their own; null where it's everybody's. */
  readonly authors: readonly Agent[] | null;
  readonly backups: Backups;
  /** A whole backup a stopped run left: the store as it was before, the one to keep. */
  readonly before: BackupPath | null;
}

export type StoreDone =
  | { readonly is: "current" }
  /** Its history is git's, so it isn't backed up. */
  | { readonly is: "read"; readonly added: readonly MigrationName[] }
  | {
      readonly is: "made-again";
      readonly was: StoreWords["was"];
      readonly from: readonly HeldStore[];
    }
  | UpFromBackup;

export interface StoreSaid {
  readonly store: HeldStore;
  readonly done: StoreDone;
  /** The rows that others had and it hadn't, which it has now. */
  readonly lacked: readonly OldRow[];
}

export interface MigrateSaid {
  /** The repo's name, as its backups are named. */
  readonly repo: UnderAll["place"]["repo"];
  /** When what an earlier run began, and this one finished, was begun, if any was. */
  readonly finished: Timestamp | null;
  /** In the config's order: the one that was named, where another is still to be brought up. */
  readonly each: readonly StoreSaid[];
  /** The one named, where it was the last to be brought up, so that every other was made whole with it. */
  readonly last: HeldStore | null;
  /** Each old row's new id, where an older dalbo's were written anew (slice-012c, R8). */
  readonly ids: ReadonlyMap<FactId, FactId>;
  readonly left: readonly LeftRow[];
  /** The backup the old rows were taken from, where a stopped run left a store's file past its config (slice-062, Design 6). */
  readonly rowsFrom: Backup | null;
}

/**
 * The newest whole backup a stopped run left, but this run's own: one at the version the store had, made by a run that never wrote the config (slice-003a2c,
 * Design 2). A finished run's is older. Not the one its rows came from, which is said by itself.
 */
const stoppedRun = (
  { whole }: Backups,
  not: readonly (BackupPath | undefined)[],
  { version: had }: InPlace["entry"],
): BackupPath | null =>
  whole
    .filter(({ version }) => version?.name === had.name && version.hash === had.hash)
    .filter(({ path }) => !not.includes(path))
    .at(-1)?.path ?? null;

type InPlace = ReturnType<typeof inPlaceOf>[number];

/** One that was older, and is backed up; null for one that isn't. */
const upFrom = async (
  { ctx, place, where }: UnderAll,
  { all, left: { rowsFrom }, brought, backups: made }: RunDone,
  { store, copiedBy }: StoreToMigrate,
): Promise<UpFromBackup | null> => {
  const backup = made.get(store);
  const [one] = inPlaceOf(all).flatMap(({ entry, bringUp }) =>
    entry.type === store && bringUp !== null ? [{ entry, added: bringUp.missing }] : [],
  );
  if (backup === undefined || one === undefined) return null;
  const of = { repo: place.repo, id: where.repo, store: one.entry.type };
  const backups = await ctx.facts.backups(where.folder, of);
  const { backup: its } = await inFolderOf(ctx, where.folder, store);
  return {
    is: "brought-up",
    backup,
    holds: its.holds,
    added: one.added,
    authors: copiedBy === "its-author" ? [...new Set(brought?.get(store))] : null,
    backups,
    before: stoppedRun(backups, [backup, rowsFrom?.path], one.entry),
  };
};

const doneTo = async (under: UnderAll, run: RunDone, of: StoreToMigrate): Promise<StoreDone> => {
  const { store, words } = of;
  const { lost, each } = run.scope.plan;
  if (lost.some((one) => one.of.store === store))
    return { is: "made-again", was: words.was, from: each.map((one) => one.of.store) };
  const up = await upFrom(under, run, of);
  if (up !== null) return up;
  const bringUp = run.all.find(({ entry }) => entry.type === store)?.bringUp ?? null;
  return bringUp === null ? { is: "current" } : { is: "read", added: bringUp.missing };
};

/** What's kept may be from another store's being brought up by itself, so one that names a store says nothing of it. */
const finishedBy = (
  { brought, left: { kept } }: RunDone,
  named: HeldStore | null,
): MigrateSaid["finished"] =>
  brought === null || named !== null || kept === null ? null : kept.at;

/** What's to be said of `run`, `named` the one store it was asked for. */
export const outcomeOf = async (
  under: UnderAll,
  run: RunDone,
  named: HeldStore | null,
): Promise<MigrateSaid> => {
  const { all, left, plan, scope, brought } = run;
  const stores = [...scope.plan.each, ...scope.plan.lost];
  const inOrder = all.flatMap(({ entry }) => stores.filter(({ of }) => of.store === entry.type));
  const lacked = new Map(scope.plan.each.map((one) => [one.of.store, one.lacked]));
  const each = await Promise.all(
    inOrder.map(async (one): Promise<StoreSaid> => {
      const done = await doneTo(under, run, one.of);
      return { store: one.of.store, done, lacked: lacked.get(one.of.store) ?? [] };
    }),
  );
  const waiting = await leftIn(under, stores);
  const isLast = !scope.isPart && all.some(({ entry, isOlder }) => isOlder && entry.type === named);
  return {
    repo: under.place.repo,
    finished: finishedBy(run, named),
    each,
    last: isLast && all.length > 1 ? named : null,
    ids: brought === null ? new Map() : plan.hold.ids,
    left: waiting,
    rowsFrom: left.rowsFrom,
  };
};
