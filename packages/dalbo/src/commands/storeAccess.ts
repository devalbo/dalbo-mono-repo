import { lineBreak, message, value } from "@optique/core/message";
import type { ShownWords } from "dalbo-brands";
import { join } from "node:path";
import type { StoreChoice } from "#src/adapters/folderPorts.ts";
import type { Context } from "#src/adapters/ports.ts";
import {
  type FilePath,
  DALBO_RELAY,
  type RelayAddress,
  type Agent,
  type Repo,
  type LockHold,
  type HeldStore,
  type RepoId,
  type StoreFolder,
  type StoreWhere,
  repoIdSchema,
  sharedBaseOf,
  storeFolderSchema,
  storeWhereSchema,
  type RelayPort,
} from "dalbo-facts";
import type { JudgedStore } from "#src/facts/layout/version.ts";
import { StoreParityError } from "#src/facts/parity/gaps.ts";
import { type CommandStore, commandStoreOf } from "#src/commands/signed/commandStore.ts";
import { findRoot, repoOf } from "./repoRoot.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { asMeOf, authorOf } from "./storeChoice.ts";
import { LineUnreadableError, type SaysOfItself, type WritesTo } from "dalbo-store-interface";
import { writesToOf } from "#src/facts/parity/says.ts";
import {
  closedAfter,
  refusedBy,
  slowOrConfig,
  logUnreadable,
} from "#src/commands/store/refusals.ts";
import { closesSaid } from "#src/facts/parity/bodyError.ts";
import {
  type JudgedWhere,
  judgedFor,
  stillCurrentBy,
  StoreMovedOn,
} from "#src/commands/store/judged.ts";
import { listRefused } from "#src/commands/store/refusing/listRefused.ts";
import { toldOf } from "#src/recording/trouble/watch/faults.ts";
import { parityRefusal } from "#src/commands/signed/storeRefusals.ts";

/**
 * The one store a command opens, and where it is (slice-002a2, Design 1): `DevParityStore`, which
 * writes to each store its config names and reads them all, refusing when they differ; or, for tests and
 * diagnosis, one alone (`DALBO_STORE`). Writes have gone to both from the start (devalbo,
 * 2026-12-05: "start writing from outset to sqlite and evolu stores simultaneously"), and now every
 * read checks they agree ("i thought we were keeping parity in all aspects for both from the
 * outset").
 */

/** A command's store options, parsed: `--author` (or `DALBO_AUTHOR`), and `--relay`. */
export interface WriteArgs {
  readonly author: Agent | null;
  readonly relay: RelayAddress | null;
  /**
   * The folder's lock, when the write is made under it: given to the store, so the JSON store's write
   * uses it, never taking it again (slice-022a, A16: `init` names the repo under its set-up's hold).
   */
  readonly held?: LockHold;
}

/** A read's options: a read has an author as a write does (Design 2). */
export type ReadArgs = WriteArgs;

/** The port `dalbo relay` serves on unless told otherwise: DALBO_RELAY's. */
export const RELAY_PORT = 4398;

/** The repo's id: the start of its first commit, which names its store's folder. */
const repoIdOf = async (ctx: Context, root: FilePath): Promise<RepoId> =>
  repoIdSchema.parse((await ctx.code.repoIdentity(root)).slice(0, 12));

/**
 * Where this repo's stores live: per machine, outside the repo, shared by every worktree, under
 * `DALBO_STORE_DIR` when it's set; or, for tests of the real binary, exactly
 * `TEST_DALBO_STORE_DIR`, with no git asked.
 */
export const storeFolderOf = async (ctx: Context, root: FilePath): Promise<StoreFolder> => {
  if (ctx.env.testStoreDir !== null) {
    return ctx.env.testStoreDir;
  }
  const base = ctx.env.storeDir ?? sharedBaseOf(ctx.env.home);
  return storeFolderSchema.parse(join(base, await repoIdOf(ctx, root)));
};

/** Where a store of `kind` for the repo at `root` is: its folder, the repo id, its kind. */
export const storeWhereOf = async (ctx: Context, root: FilePath): Promise<StoreWhere> =>
  storeWhereSchema.parse({
    folder: await storeFolderOf(ctx, root),
    repoId: ctx.env.testStoreDir === null ? await repoIdOf(ctx, root) : null,
  });

/**
 * The repo id a row is written with where git isn't asked, under `TEST_DALBO_STORE_DIR`
 * (slice-003a2a, asked of the slice owner 2): every row needs one, and none is real there.
 */
export const NO_REPO_ID = repoIdSchema.parse("000000000000");

/** The workspace at or above `from`, or why there's none. */
export const rootOf = async (ctx: Context, from: FilePath): Promise<CommandResult<FilePath>> => {
  const root = await findRoot(ctx, from);
  return root === null
    ? failed(
        "ROOT_NOT_FOUND",
        message`no pnpm-workspace.yaml at or above ${value(from)}${lineBreak()}run dalbo in the repo`,
      )
    : succeeded(root);
};

/** Who runs the command, and about which repo: its moniker and its folder. */
interface Runner {
  readonly me: Agent;
  /** What a suggested command takes to run as `me` (`asMeOf`). */
  readonly asMe: ShownWords;
  readonly repo: Repo;
  /** The repo's id, in every row it writes; `NO_REPO_ID` where git isn't asked. */
  readonly repoId: RepoId;
  readonly root: FilePath;
}

/** Who runs it, and what its store says of its writes (slice-062e): how far they go, and what came of one that failed. */
export interface Writer extends Runner, Pick<SaysOfItself, "writeFailed"> {
  readonly writesTo: WritesTo;
}

/** Whose a refusal is, and what a command it suggests takes to run as them. */
export type SignedAs = Pick<Runner, "me" | "asMe">;

/** Where a command runs and as whom: its writer, its store folder, and its relay. */
export interface Place extends Runner {
  readonly folder: StoreFolder;
  readonly relay: RelayAddress;
}

/**
 * The repo at or above `from`, the author (`--author`, or `DALBO_AUTHOR`), and the store folder; or
 * the first of these that can't be had. Which store `DALBO_STORE` names is the config's to say, so
 * it's read as the folder is judged (`entryFor`), or, by `import`, which has no config yet, as a type.
 */
export const placeOf = async (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
): Promise<CommandResult<Place>> => {
  const root = await rootOf(ctx, from);
  if (!root.success) {
    return root;
  }
  const author = authorOf(ctx, args.author);
  if (!author.success) {
    return author;
  }
  return succeeded({
    me: author.data,
    asMe: asMeOf(args.author),
    repo: await repoOf(ctx, root.data),
    repoId: (await storeWhereOf(ctx, root.data)).repoId ?? NO_REPO_ID,
    root: root.data,
    folder: await storeFolderOf(ctx, root.data),
    relay: args.relay ?? DALBO_RELAY,
  });
};

/** Where `place` judges: its folder, this repo's id (none under `TEST_DALBO_STORE_DIR`), as whom. */
export const whereOf = async (ctx: Context, place: Place): Promise<JudgedWhere> => ({
  folder: place.folder,
  repo: (await storeWhereOf(ctx, place.root)).repoId,
  asMe: place.asMe,
  repoName: place.repo,
  now: ctx.now,
});

/**
 * Opens the command's store, as its author, for the repo at or above `from`, runs `body` on it,
 * and closes it. Every command that touches the stores says who runs it, so one without an author
 * is refused; stores that differ refuse it too (`STORE_PARITY`).
 */
export const withStore = <T>(
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  body: (store: CommandStore, writer: Writer) => Promise<CommandResult<T>>,
): Promise<CommandResult<T>> =>
  withOpened(
    ctx,
    { from, args },
    async (judged, choice) => succeeded(await ctx.facts.open(judged, choice)),
    (store, writer) => body(commandStoreOf(ctx, store), writer),
  );

/** How a command opens its judged store: the store, or why not. */
export type Opening<S> = (judged: JudgedStore, choice: StoreChoice) => Promise<CommandResult<S>>;

/** What's opened: closed after, and it says how far its writes go. */
type Opens = AsyncDisposable & SaysOfItself;

/** Who runs it, and the stores the workspace's config holds. */
interface Runs {
  readonly runner: Runner;
  readonly holds: readonly HeldStore[];
}

/** A store to be opened, and what's done on it. */
interface OnStore<S, T> {
  readonly opening: () => Promise<CommandResult<S>>;
  readonly body: (store: S, writer: Writer) => Promise<CommandResult<T>>;
}

/** `body` run on the store `opening` gives, and closed after; what either threw refused, where it's a refusal. */
const ranOn = async <S extends Opens, T>(
  ctx: Context,
  { runner, holds }: Runs,
  { opening, body }: OnStore<S, T>,
): Promise<CommandResult<T>> => {
  let done: CommandResult<T> | null = null;
  try {
    const opened = await opening();
    if (!opened.success) return opened;
    await using store = opened.data;
    const { writesTo, writeFailed } = store;
    done = await body(store, { ...runner, writeFailed, writesTo: writesToOf(writesTo, holds) });
    return done;
  } catch (thrown) {
    // The body's own refusal, its store's close failing after it: the refusal said, then the close's (C8).
    if (done?.success === false) return closedAfter(done, closesSaid(thrown));
    return refusedBy(thrown, (error) => {
      if (error instanceof StoreMovedOn) return { success: false, error: error.refusal };
      if (error instanceof StoreParityError)
        return toldOf(ctx, parityRefusal(error, runner), runner.me);
      if (error instanceof LineUnreadableError) return logUnreadable(error, runner.asMe);
      return slowOrConfig(error, ctx.now);
    });
  }
};

/** `withStore`, the store opened by `open`: the JSON store alone, for `pages render` (slice-012c). */
export const withOpened = async <S extends Opens, T>(
  ctx: Context,
  { from, args }: { readonly from: FilePath; readonly args: WriteArgs },
  open: Opening<S>,
  body: (store: S, writer: Writer) => Promise<CommandResult<T>>,
): Promise<CommandResult<T>> => {
  const place = await placeOf(ctx, from, args);
  if (!place.success) {
    return place;
  }
  const where = await whereOf(ctx, place.data);
  const judging = await judgedFor(ctx, where);
  if (!judging.success) {
    return judging;
  }
  const { judged, kind, holds } = judging.data;
  const { folder: _folder, relay, ...runner } = place.data;
  ctx.recording?.placed({ repoId: runner.repoId });
  const choice = {
    kind,
    author: runner.me,
    relay,
    held: args.held ?? null,
    stillCurrent: stillCurrentBy(() => judgedFor(ctx, where)),
  };
  const opening = () => open(judged, choice);
  return listRefused(ctx, where, () => ranOn(ctx, { runner, holds }, { opening, body }));
};

/**
 * `dalbo relay`: serves, from the repo's store folder, the relay the Evolu authors sync through,
 * until stopped; tells `started` where.
 */
export const serveRelay = async (
  ctx: Context,
  from: FilePath,
  port: RelayPort,
  started: (address: RelayAddress) => void,
): Promise<CommandResult<{ readonly port: RelayPort }>> => {
  const root = await rootOf(ctx, from);
  if (!root.success) {
    return root;
  }
  await ctx.facts.serveRelay(await storeFolderOf(ctx, root.data), port, started);
  return succeeded({ port });
};
