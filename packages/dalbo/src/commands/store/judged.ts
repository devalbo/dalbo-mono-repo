import { envVar, lineBreak, message, value } from "@optique/core/message";
import type { ShownWords } from "dalbo-brands";
import type { Context } from "#src/adapters/ports.ts";
import {
  type StoreConfig,
  type StoreEntry,
  type StoreId,
  storeIdSchema,
} from "#src/facts/layout/config.ts";
import type { ConfigRead } from "#src/facts/layout/configRead.ts";
import type { BackupPath } from "#src/facts/layout/backup.ts";
import {
  backupWords,
  configInvalid,
  NEWER_ADVICE,
  notSetUp,
  olderUnreleased,
  refusalFor,
  storesOf,
  unknownWords,
  wrongRepo,
} from "./refusals.ts";
import { partwayIn } from "./rebuildRefusals.ts";
import { unreleasedOn } from "#src/commands/store/migrating/released.ts";
import {
  type JudgedStore,
  type StoreVersion,
  judge,
  judgedStoreOf,
  storesIn,
  toFillOf,
} from "#src/facts/layout/version.ts";
import type { StoreMovedOnOf } from "#src/commits/checkpoint.contract.ts";
import type { StillCurrent } from "dalbo-store-json";
import { noStoreRefusal } from "#src/commands/signed/setAside.ts";
import { type CommandError, type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import {
  type HeldStore,
  type RepoId,
  STORE_FILES,
  type FilePath,
  filePathSchema,
  type StoreFolder,
  type StoreType,
  type Repo,
  type Clock,
} from "dalbo-facts";

/**
 * A command's store judged, once, before anything opens it (slice-003a2c, Design 1; implementation,
 * "Judged once a command"): the repo, the config, `DALBO_STORE` against it, then each store the
 * command opens, and no other. What it gives is what the opens take.
 */

/** What judging gives a command: its store, judged, and which of the config's it opens. */
export interface Judging {
  readonly judged: JudgedStore;
  readonly kind: StoreType;
  /** The stores the folder holds, one, or parity's two or three: where every row has to be. */
  readonly holds: readonly HeldStore[];
}

/** Where a command judges, and as whom: from its `Place`. */
export interface JudgedWhere {
  readonly folder: StoreFolder;
  readonly repo: RepoId | null;
  readonly asMe: ShownWords;
  /** The repo's name, as its backups are named. */
  readonly repoName: Repo;
  /** The clock, read only for a file to set aside, named by its time. */
  readonly now: Clock["now"];
}

/**
 * The folder's config, or null when it has none; refused when it's another repo's, a newer
 * dalbo's or a mistake, another repo's first, whatever else it says (Design 1; cl-rp1's J).
 */
export const configIn = (
  config: ConfigRead,
  folder: StoreFolder,
  repo: RepoId | null,
): CommandResult<StoreConfig | null> => {
  if (config.is === "none") return succeeded(null);
  if (repo !== null && config.repoId !== null && config.repoId !== repo) {
    const name = config.is === "read" ? config.config.repo?.name : undefined;
    return wrongRepo(folder, name, config.repoId, repo);
  }
  if (config.is === "read") return succeeded(config.config);
  return config.is === "newer"
    ? failed(
        "STORE_DIVERGED",
        message`the store at ${value(folder)} is from a dalbo this one doesn't know: ${unknownWords(config.what)}${lineBreak()}${NEWER_ADVICE}`,
      )
    : configInvalid(folder, config.lines);
};

/** The store `DALBO_STORE` names by its id, or, unset, the `parity` entry or the one store there is. */
export const entryFor = (
  ctx: Context,
  config: StoreConfig,
  folder: StoreFolder,
): CommandResult<StoreEntry> => {
  const set = ctx.env.store;
  const ids = config.stores.map((entry) => entry.id);
  const id = storeIdSchema.safeParse(set);
  const named =
    set === null
      ? (config.stores.find((entry) => entry.type === "parity") ?? config.stores[0])
      : config.stores.find((entry) => id.success && entry.id === id.data);
  return named === undefined
    ? failed(
        "VALUE_INVALID",
        message`${envVar("DALBO_STORE")}: ${String(set)} isn't a store ${value(`${folder}/${STORE_FILES.config}`)} names${lineBreak()}give ${ids.join(", ")}, or leave it unset`,
      )
    : succeeded(named);
};

/** The stores an entry opens, by their ids: every one parity names. */
const opensOf = (entry: StoreEntry): readonly StoreId[] =>
  entry.type === "parity" ? entry.config.stores : [entry.id];

/** The newest whole backup of any of `stores`, by its time (choice 8): what a refusal names. */
const newestOf = async (
  ctx: Context,
  where: JudgedWhere,
  config: StoreConfig,
  stores: readonly StoreId[],
): Promise<BackupPath | null> => {
  // the JSON store has no backups: what it held is in git, whoever keeps its folder (Design 1)
  const types = config.stores.flatMap((entry) =>
    (entry.type === "sqlite" || entry.type === "evolu") && stores.includes(entry.id)
      ? [entry.type]
      : [],
  );
  const found = await Promise.all(
    types.map(
      async (store) =>
        (await ctx.facts.backups(where.folder, { repo: where.repoName, id: where.repo, store }))
          .whole,
    ),
  );
  return (
    found
      .flat()
      .toSorted((a, b) => a.time.localeCompare(b.time))
      .at(-1)?.path ?? null
  );
};

/** What SQLite keeps beside its file, each that's there: a `-wal` left is written over whatever file has the name next (slice-033d2). */
const besideIn = async (ctx: Context, folder: StoreFolder): Promise<readonly FilePath[]> => {
  const files = ["-wal", "-shm"].map((end) =>
    filePathSchema.parse(`${folder}/${STORE_FILES.sqlite}${end}`),
  );
  const there = await Promise.all(files.map((file) => ctx.files.exists(file)));
  return files.filter((_file, at) => there[at] === true);
};

/**
 * A verdict but current refused: a lost or unreadable store's naming the newest backup; an older
 * shared store's, found by an unreleased dalbo, saying so (Design 4).
 */
export const refused = async (
  ctx: Context,
  version: Exclude<StoreVersion, { readonly is: "current" }>,
  config: StoreConfig,
  where: JudgedWhere,
): Promise<CommandResult<never>> => {
  if (version.is === "older") {
    const unreleased = await unreleasedOn(ctx, where.folder, where.repo);
    return unreleased === null
      ? refusalFor(version, config, where)
      : olderUnreleased(where.folder, unreleased);
  }
  if (version.is === "missing") {
    return refusalFor(version, config, where, await newestOf(ctx, where, config, version.stores));
  }
  if (version.is !== "unreadable" && version.is !== "not-dalbos")
    return refusalFor(version, config, where);
  const isOnly = storesOf(config).length === 1;
  return noStoreRefusal(version, where, {
    beside: await besideIn(ctx, where.folder),
    onlyStore: isOnly ? backupWords(await newestOf(ctx, where, config, [version.store])) : null,
  });
};

/** How `facts copy` finds the folder: one store, nothing to copy between; or several, any lost named. */
export type CopyJudging =
  | { readonly is: "one" }
  | {
      readonly is: "several";
      readonly judged: JudgedStore;
      readonly missing: readonly HeldStore[];
    };

/**
 * The folder judged for `facts copy`, the pair's or the trio's (choice 9): with one store there's nothing to copy
 * between, and nothing more is looked at; a store lost is filled, where every other command is
 * refused; any other trouble is refused as it is for them.
 */
export const judgedToCopy = async (
  ctx: Context,
  where: JudgedWhere,
): Promise<CommandResult<CopyJudging>> => {
  const partway = await partwayIn(ctx, where.folder, where.asMe);
  if (!partway.success) return partway;
  const seen = await ctx.facts.look(where.folder);
  const config = configIn(seen.config, where.folder, where.repo);
  if (!config.success) return config;
  const set = config.data;
  if (set === null) return notSetUp(storesIn(seen), where);
  const entry = entryFor(ctx, set, where.folder);
  if (!entry.success) return entry;
  if (entry.data.type !== "parity") return succeeded({ is: "one" });
  const opens = opensOf(entry.data);
  const version = judge(seen, ctx.facts.known, where.repo, opens);
  if (version.is === "current") {
    return succeeded({
      is: "several",
      judged: judgedStoreOf(where.folder, version, set),
      missing: [],
    });
  }
  if (version.is !== "missing" || opens.every((id) => version.stores.includes(id))) {
    return refused(ctx, version, set, where);
  }
  const missing = set.stores.flatMap((each) =>
    each.type !== "parity" && version.stores.includes(each.id) ? [each.type] : [],
  );
  return succeeded({ is: "several", judged: toFillOf(where.folder, version, set), missing });
};

/** Judges the folder for the command, once; refused as the first trouble says (Design 1). */
export const judgedFor = async (
  ctx: Context,
  where: JudgedWhere,
): Promise<CommandResult<Judging>> => {
  const partway = await partwayIn(ctx, where.folder, where.asMe);
  if (!partway.success) return partway;
  const seen = await ctx.facts.look(where.folder);
  const config = configIn(seen.config, where.folder, where.repo);
  if (!config.success) return config;
  if (config.data === null) return notSetUp(storesIn(seen), where);
  const entry = entryFor(ctx, config.data, where.folder);
  if (!entry.success) return entry;
  const version = judge(seen, ctx.facts.known, where.repo, opensOf(entry.data));
  if (version.is !== "current") return refused(ctx, version, config.data, where);
  const judged = judgedStoreOf(where.folder, version, config.data);
  return succeeded({ judged, kind: entry.data.type, holds: judged.holds });
};

/** The store no longer as it was judged, found under the lock: what opening it now is refused with (slice-033b). */
export class StoreMovedOn extends Error implements StoreMovedOnOf {
  readonly refusal: CommandError;

  constructor(refusal: CommandError) {
    super("the store isn't as it was when this command opened it");
    this.name = "StoreMovedOn";
    this.refusal = refusal;
  }
}

/** The judging an opener opened by, asked again; `StoreMovedOn` with its refusal when it's refused. */
export const stillCurrentBy =
  (judging: () => Promise<CommandResult<unknown>>): StillCurrent =>
  async () => {
    const again = await judging();
    if (!again.success) throw new StoreMovedOn(again.error);
  };

/** For a store the command has just built, apart or under its own hold: nothing else can have moved it on. */
export const JUST_BUILT: StillCurrent = () => Promise.resolve();

export { notSetUp } from "./refusals.ts";
