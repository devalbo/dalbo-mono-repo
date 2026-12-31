import { lineBreak, message, value } from "@optique/core/message";
import type { FolderStore } from "#src/adapters/folderPorts.ts";
import type { Context } from "#src/adapters/ports.ts";
import {
  type Agent,
  type FilePath,
  type JsonRoot,
  whyOf,
  type RepoId,
  type StoreFolder,
  repoNameSchema,
  jsonLogsAt,
} from "dalbo-facts";
import type { InitStore, StoreConfig } from "#src/facts/layout/config.ts";
import { listsIn } from "#src/commands/store/refusing/keptWhere.ts";
import type { RecordsMade } from "#src/facts/layout/made.ts";
import { madeStoreOf } from "#src/facts/layout/version.ts";
import {
  type FoundStore,
  type SetUp,
  type Asked,
  foundIn,
  setUpFor,
} from "#src/facts/layout/setUp.ts";
import { type CommandError, type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import { configIn, JUST_BUILT } from "#src/commands/store/judged.ts";
import { type Place, placeOf, storeWhereOf, type WriteArgs } from "#src/commands/storeAccess.ts";
import { newestFirst, ofRepo } from "#src/commands/factRows.ts";
import type { Signed } from "#src/commands/signing.ts";
import { settleAndWrite } from "#src/commands/signed/checkedWrites.ts";
import { optionNamed } from "#src/catalog/said.ts";
import { askedFor } from "./asked.ts";
import { fileRefused } from "./fileRefused.ts";

/**
 * `dalbo init`: sets a store folder up, the store's part of backlog item 42 (slice-003a2c, Design 1;
 * implementation, choices 3 and 11). It looks, says what it found, asks which store to keep (or
 * takes `--store`), then under the lock looks again, makes what it keeps and isn't there, and
 * writes the config. It changes no store it finds.
 */

/** What `init` did: the config the folder had, or the set-up it wrote. */
export type InitDone =
  | { readonly is: "had"; readonly config: StoreConfig }
  | {
      readonly is: "set-up";
      readonly setUp: SetUp;
      /** The JSON store, where it's kept: made, or there already. */
      readonly json: RecordsMade | null;
    };

/** What `init` says: the folder, what it found there, and what it did. */
export interface InitSaid {
  readonly folder: StoreFolder;
  readonly found: readonly FoundStore[];
  readonly done: InitDone;
  /** The repo's name: written (`repoNamed`), there already, or not written, the store refusing it. */
  readonly named: Named;
}

/**
 * What became of the repo's name (slice-003a2a, G7): written; there already; or refused, as a
 * store not brought up refuses every write, which leaves `init` itself done.
 */
export type Named =
  | { readonly is: "written"; readonly signed: Signed }
  | { readonly is: "there" }
  | { readonly is: "refused"; readonly error: CommandError };

export interface InitArgs extends WriteArgs {
  readonly store: InitStore | null;
  /** `--root`: the system of record's folder, as typed; the JSON store goes in its `store/`. */
  readonly root: FilePath | null;
}

/** One kept at a root of its own made there, or left as it is, and which; null with none. Refused, as the root is what was typed. */
const madeAt = async (
  root: JsonRoot | null,
  rooted: FolderStore | undefined,
  me: Agent,
): Promise<CommandResult<RecordsMade | null>> => {
  if (root === null || rooted === undefined) return succeeded(null);
  const { isThere, madeFor } = rooted.keeping;
  const made = !isThere();
  try {
    await madeFor(me);
    return succeeded({ store: rooted.store, root, made });
  } catch (error) {
    return failed(
      "VALUE_INVALID",
      message`${optionNamed("root")}: ${value(jsonLogsAt(root))} can't be made: ${whyOf(error)}${lineBreak()}give a folder you can write in`,
    );
  }
};

/** The stores to make made, one there with no list among them, as its making was stopped: first one with a root, so a root that can't be leaves nothing made. */
const storesMade = async (
  ctx: Context,
  { folder, me, relay }: Place,
  { config, make }: SetUp,
): Promise<CommandResult<RecordsMade | null>> => {
  const judged = madeStoreOf(folder, config);
  const stores = ctx.facts.storesOf({ judged, me, relay, held: null, stillCurrent: JUST_BUILT });
  const rooted = stores.find(({ keptAt }) => keptAt.is === "at-a-root");
  const json = await madeAt(judged.recordsFolder, rooted, me);
  if (!json.success) return json;
  for (const { store, keeping } of stores) {
    if (make.some((lacking) => lacking === store)) await keeping.madeFor(me);
  }
  return json;
};

/** Under the lock: a second look, then the stores made and the config written. */
const setUpUnderLock = async (
  ctx: Context,
  place: Place,
  asked: Asked,
  repo: { readonly id: RepoId; readonly name: Place["repo"] } | null,
): Promise<CommandResult<InitDone>> => {
  const seen = await ctx.facts.look(place.folder);
  if (seen.config.is === "read") return succeeded({ is: "had", config: seen.config.config });
  const lists = await listsIn(ctx, place.folder);
  const found = foundIn(seen, lists);
  const setUp = setUpFor(found, asked, ctx.facts.known, repo);
  const json = await storesMade(ctx, place, setUp);
  if (!json.success) return json;
  await ctx.facts.writeConfig(place.folder, setUp.config);
  return succeeded({ is: "set-up", setUp, json: json.data });
};

/**
 * The repo's name, written as `repoNamed` (slice-003a2a, G7): for a store with none, or when the
 * repo goes by another name now; nothing when its newest is this one. A store set up already, by
 * an older dalbo, is named too.
 */
const nameRepo = async (ctx: Context, from: FilePath, args: WriteArgs): Promise<Named> => {
  const named = await settleAndWrite<"repoNamed", null>(
    ctx,
    { from, args },
    {
      kinds: ["repoNamed"],
      settle: ({ rows, who: { repo, repoId } }) => {
        const [newest] = ofRepo(rows.list("repoNamed"), repoId).toSorted(newestFirst);
        const repoName = repoNameSchema.parse(repo);
        if (newest?.repoName === repoName) return succeeded({ factsAt: null, extra: null });
        return succeeded({
          factsAt: (at) => [{ type: "repoNamed", repoId, atTime: at, repoName }],
          extra: null,
        });
      },
    },
  );
  if (!named.success) return { is: "refused", error: named.error };
  const [signed] = named.data.signed ?? [];
  return signed === undefined ? { is: "there" } : { is: "written", signed };
};

/**
 * The set-up, then the repo's name, under one hold of the folder's lock (slice-022a, A16). `init`
 * once wrote `repoNamed` after letting the lock go, and took none when it found the store set up, so
 * two `init`s at once could each find no name and each write one: V9 failed 2 times in 48 under the
 * check's load, a design flaw, not a timer. Now both are written under one hold, a store already set
 * up as well as a new one, and the name's write is given the hold (`WriteArgs.held`), so the JSON
 * store's write never takes the lock again. Refused, naming nothing, when another dalbo kept the lock
 * past the wait (`STORE_LOCKED`).
 */
const namedUnderLock = (
  ctx: Context,
  folder: StoreFolder,
  from: FilePath,
  args: WriteArgs,
  setUp: () => Promise<CommandResult<Omit<InitSaid, "named">>>,
): Promise<CommandResult<InitSaid>> =>
  ctx.facts.holdingLock(folder, async (hold) => {
    const said = await setUp();
    if (!said.success) return said;
    const named = await nameRepo(ctx, from, { ...args, held: hold });
    return succeeded({ ...said.data, named });
  });

export const init = async (
  ctx: Context,
  from: FilePath,
  args: InitArgs,
): Promise<CommandResult<InitSaid>> => {
  const place = await placeOf(ctx, from, args);
  if (!place.success) return place;
  const { folder } = place.data;
  const { repoId } = await storeWhereOf(ctx, place.data.root);
  const seen = await ctx.facts.look(folder);
  const config = configIn(seen.config, folder, repoId);
  if (!config.success) return config;
  const lists = await listsIn(ctx, folder);
  const found = foundIn(seen, lists);
  if (config.data !== null) {
    const had = succeeded({ folder, found, done: { is: "had", config: config.data } } as const);
    return namedUnderLock(ctx, folder, from, args, () => Promise.resolve(had));
  }
  for (const listed of lists) {
    const refused = await fileRefused(ctx, listed, folder);
    if (refused !== null) return refused;
  }
  const asked = await askedFor(ctx, from, args, found);
  if (!asked.success) return asked;
  const repo = repoId === null ? null : { id: repoId, name: place.data.repo };
  return namedUnderLock(ctx, folder, from, args, async () => {
    const done = await setUpUnderLock(ctx, place.data, asked.data, repo);
    return done.success ? succeeded({ folder, found, done: done.data }) : done;
  });
};
