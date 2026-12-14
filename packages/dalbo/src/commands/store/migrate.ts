import { commandLine, lineBreak, message, value } from "@optique/core/message";
import { unreleasedRefusal } from "./refusals.ts";
import { unreleasedOn } from "./released.ts";
import { whyOf } from "../../facts/storeWriteError.ts";
import type { Context, FilePath } from "../../adapters/ports.ts";
import type { BackupOf, BackupPath, Backups } from "../../facts/layout/backup.ts";
import type { MigrationName, StoreConfig, StoreEntry } from "../../facts/layout/config.ts";
import { EvoluBringUpFailed } from "../../facts/layout/bringUpFailed.ts";
import { judge, storesIn } from "../../facts/layout/version.ts";
import type { Agent } from "../../facts/sliceSchema.ts";
import type { StoreFolder } from "../../facts/storeWhere.ts";
import { type CommandResult, failed, succeeded } from "../result.ts";
import { type Place, placeOf, whereOf, type WriteArgs } from "../storeAccess.ts";
import {
  configIn,
  entryFor,
  type JudgedWhere,
  lockedRefusal,
  notSetUp,
  refused,
} from "./judged.ts";

type OneStore = Extract<StoreEntry, { readonly type: "sqlite" | "evolu" }>;

/** What `facts migrate` did, for the CLI to say (Design 2). */
export interface MigrateSaid {
  readonly folder: StoreFolder;
  readonly store: "sqlite" | "evolu";
  readonly done:
    | { readonly is: "current" }
    | {
        readonly is: "brought-up";
        readonly backup: BackupPath;
        readonly added: readonly MigrationName[];
        readonly authors: readonly Agent[];
        readonly backups: Backups;
        /** A whole backup a stopped run left: the store as it was before, the one to keep. */
        readonly before: BackupPath | null;
        /** The repo's name, as its backups are named. */
        readonly repo: string;
      };
}

const migrateFailed = (
  step: string,
  error: unknown,
  backup: BackupPath | null,
): CommandResult<never> =>
  failed(
    "MIGRATE_FAILED",
    message`${step}: ${whyOf(error)}${lineBreak()}${backup === null ? "nothing was changed: run it again" : message`nothing was lost: run it again; as it was before: ${value(backup)}`}`,
  );

/** A pair, or the parity entry, refused: a run a store, each named (devalbo: "one store at a time"). */
const oneAtATime = (config: StoreConfig, asMe: string): CommandResult<never> => {
  const runs = config.stores
    .filter((entry) => entry.type !== "parity")
    .map((entry) => `DALBO_STORE=${entry.id} pnpm dalbo facts migrate${asMe}`);
  return failed(
    "STORE_REQUIRED",
    message`facts migrate brings one store up a run, and this folder's config has a pair${lineBreak()}run it for each: ${commandLine(runs.join(", then "))}`,
  );
};

/** The config with `entry` at this dalbo's newest migration: written last (Design 2, its 6). */
const broughtUp = (config: StoreConfig, entry: OneStore, ctx: Context): StoreConfig => {
  const newest = ctx.facts.known.at(-1);
  return {
    ...config,
    stores: config.stores.map((each) =>
      each.id === entry.id && each.type !== "parity" && newest !== undefined
        ? { ...each, version: newest }
        : each,
    ),
  };
};

/**
 * The newest whole backup a stopped run left, but this run's own: one at the version the store
 * still has, made by a run that never wrote the config (Design 2: "names any whole one the stopped
 * run left: that's the store as it was before, the one to keep"). A finished run's is older.
 */
const stoppedRun = (backups: Backups, own: BackupPath, entry: OneStore): BackupPath | null =>
  backups.whole
    .filter(
      ({ path, version }) =>
        path !== own && version?.name === entry.version.name && version.hash === entry.version.hash,
    )
    .at(-1)?.path ?? null;

/** Backed up, brought up and the config written, each step's failure named (Design 2, 2 to 6). */
const bringingUp = async (
  ctx: Context,
  { folder }: JudgedWhere,
  config: StoreConfig,
  entry: OneStore,
  of: BackupOf,
  added: readonly MigrationName[],
): Promise<CommandResult<MigrateSaid>> => {
  let backup: BackupPath;
  try {
    backup = await ctx.facts.backUp(folder, of, ctx.now());
  } catch (error) {
    return migrateFailed("backing up", error, null);
  }
  let authors: readonly Agent[];
  try {
    authors = await ctx.facts.bringUp(folder, entry.type);
  } catch (error) {
    const step =
      error instanceof EvoluBringUpFailed ? `evolu, for ${error.author}` : "sqlite's migrations";
    return migrateFailed(step, error, backup);
  }
  try {
    await ctx.facts.writeConfig(folder, broughtUp(config, entry, ctx));
  } catch (error) {
    return migrateFailed("the config", error, backup);
  }
  const backups = await ctx.facts.backups(folder, of);
  const before = stoppedRun(backups, backup, entry);
  return succeeded({
    folder,
    store: entry.type,
    done: { is: "brought-up", backup, added, authors, backups, before, repo: of.repo },
  });
};

/** Under the lock: judged again for the one store, then brought up when it's older (Design 2, 1). */
const underLock = async (
  ctx: Context,
  place: Place,
  where: JudgedWhere,
): Promise<CommandResult<MigrateSaid>> => {
  const seen = await ctx.facts.look(where.folder);
  const config = configIn(seen.config, where.folder, where.repo);
  if (!config.success) return config;
  const set = config.data;
  if (set === null) return notSetUp(storesIn(seen), where);
  const entry = entryFor(ctx, set, where.folder);
  if (!entry.success) return entry;
  const one = entry.data;
  if (one.type === "parity") return oneAtATime(set, where.asMe);
  const version = judge(seen, ctx.facts.known, where.repo, [one.id]);
  if (version.is === "current") {
    return succeeded({ folder: where.folder, store: one.type, done: { is: "current" } });
  }
  if (version.is !== "older") return refused(ctx, version, set, where);
  const unreleased = await unreleasedOn(ctx, where.folder, where.repo);
  if (unreleased !== null) return unreleasedRefusal(unreleased);
  const added = version.why.flatMap((each) => each.missing);
  const of = { repo: place.repo, id: where.repo, store: one.type };
  return bringingUp(ctx, where, set, one, of, added);
};

/**
 * `dalbo facts migrate` (slice-003a2c, Design 2): brings the store `DALBO_STORE` names to this
 * dalbo's version, one store a run, under the folder's lock: backed up, its migrations added (each
 * author's Evolu database opened), then its version written in the config. Writes no fact.
 */
export const migrate = async (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
): Promise<CommandResult<MigrateSaid>> => {
  const place = await placeOf(ctx, from, args);
  if (!place.success) return place;
  const where = await whereOf(ctx, place.data);
  const held = await ctx.facts.holdingLock(where.folder, () => underLock(ctx, place.data, where));
  return held.held ? held.value : lockedRefusal(where.folder);
};
