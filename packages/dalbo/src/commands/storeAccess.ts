import { lineBreak, message, value } from "@optique/core/message";
import type { ShownWords } from "dalbo-brands";
import { join } from "node:path";
import { z } from "zod";
import type { Context, FilePath } from "../adapters/ports.ts";
import type { HeldStore } from "../adapters/recordingPorts.ts";
import { type ParityGap, StoreParityError } from "../facts/devParityStore.ts";
import { StoreWriteError, whyOf } from "../facts/storeWriteError.ts";
import { DALBO_RELAY, type RelayAddress } from "../facts/relayAddress.ts";
import type { DalboFacts, FactOf } from "../facts/schema.ts";
import type { Agent, Repo } from "../facts/sliceSchema.ts";
import type { FactStore, Written } from "../facts/store.ts";
import {
  type RepoId,
  repoIdSchema,
  type StoreFolder,
  storeFolderSchema,
  type StoreKind,
  type StoreWhere,
  storeWhereSchema,
} from "../facts/storeWhere.ts";
import { findRoot, repoOf } from "./repoRoot.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { asMeOf, authorOf } from "./storeChoice.ts";
import { StoreUnreadable } from "../facts/json/jsonRead.ts";
import { StoreLocked } from "../facts/json/storeLocked.ts";
import { type JudgedWhere, judgedFor, lockedRefusal } from "./store/judged.ts";
import { logUnreadable } from "./store/refusals.ts";
import { sharedBaseOf } from "../facts/storeWhere.ts";

/**
 * The one store a command opens, and where it is (slice-002a2, Design 1): `DevParityStore`, which
 * writes to SQLite and Evolu and reads both, refusing when they differ; or, for tests and
 * diagnosis, one alone (`DALBO_STORE`). Writes have gone to both from the start (devalbo,
 * 2026-12-05: "start writing from outset to sqlite and evolu stores simultaneously"), and now every
 * read checks they agree ("i thought we were keeping parity in all aspects for both from the
 * outset").
 */

/** A command's store options, parsed: `--author` (or `DALBO_AUTHOR`), and `--relay`. */
export interface WriteArgs {
  readonly author: Agent | null;
  readonly relay: RelayAddress | null;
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
const rootOf = async (ctx: Context, from: FilePath): Promise<CommandResult<FilePath>> => {
  const root = await findRoot(ctx, from);
  return root === null
    ? failed(
        "ROOT_NOT_FOUND",
        message`no pnpm-workspace.yaml at or above ${value(from)}${lineBreak()}run dalbo in the repo`,
      )
    : succeeded(root);
};

/** Runs `body` on an open store, and closes it however `body` ends. */
export const using = async <T>(
  store: FactStore<DalboFacts>,
  body: (store: FactStore<DalboFacts>) => Promise<T>,
): Promise<T> => {
  try {
    return await body(store);
  } finally {
    await store.close();
  }
};

/** Who runs the command, which store it opened, and about which repo: its moniker and its folder. */
export interface Writer {
  readonly me: Agent;
  /** What a suggested command takes to run as `me` (`asMeOf`). */
  readonly asMe: ShownWords;
  /** The store opened: `parity`, or one alone. */
  readonly kind: StoreKind;
  readonly repo: Repo;
  /** The repo's id, in every row it writes; `NO_REPO_ID` where git isn't asked. */
  readonly repoId: RepoId;
  readonly root: FilePath;
  /** The stores the folder holds: where a run's row has to be (slice-013a). */
  readonly holds: readonly HeldStore[];
}

/**
 * A row as a refusal names it: its kind, its slice where it has one, and its id's start
 * (slice-003a2a, V22: a row with no slice is named by its kind and id, never `undefined`).
 */
export const rowWords = (type: string, fact: object, id: string): string => {
  const ofSlice = OF_A_SLICE.safeParse(fact);
  return ofSlice.success
    ? `${type} ${ofSlice.data.sliceId} ${id.slice(0, 8)}`
    : `${type} ${id.slice(0, 8)}`;
};

/** A row that names a slice. */
const OF_A_SLICE = z.looseObject({ sliceId: z.string() });

/** A gap said as its row (`rowWords`) and where it's missing. */
const gapWords = ({ type, id, fact, missingFrom, author, evoluAuthor }: ParityGap): string =>
  missingFrom === "neither"
    ? `${rowWords(type, fact, id)} is ${author ?? "no one"}'s in sqlite and ${evoluAuthor ?? "no one"}'s in evolu`
    : `${rowWords(type, fact, id)} isn't in ${missingFrom}`;

/**
 * Who copies a gap closed: anyone, into SQLite; into Evolu, only the fact's author, since
 * `facts copy` writes no other author's database (Design 5). A fact with no author is the runner's
 * to try, and `facts copy` says what then.
 */
const copierOf = (writer: Writer, { author, missingFrom }: ParityGap): string =>
  missingFrom === "sqlite" || author === null || author === writer.me
    ? `pnpm dalbo facts copy${writer.asMe}`
    : `pnpm dalbo facts copy --author ${author}`;

/**
 * The stores differ: each fact one holds and the other doesn't, then what to do: copy them over,
 * each by whoever can (slice-002a2, Designs 1 and 5; cl-rv1's validation, 2026-12-11: the copy
 * once named only, so another author's gap sent the runner round in a circle).
 */
const parityRefusal = (error: StoreParityError, writer: Writer): CommandResult<never> =>
  failed(
    "STORE_PARITY",
    error.gaps.some((gap) => gap.missingFrom === "neither")
      ? message`the stores differ: ${error.gaps.map((gap) => gapWords(gap)).join("; ")}${lineBreak()}a fact under two authors is a store gone wrong: start the stores again`
      : message`the stores differ: ${error.gaps.map((gap) => gapWords(gap)).join("; ")}${lineBreak()}copy what each is missing: ${[...new Set(error.gaps.map((gap) => copierOf(writer, gap)))].join(", then ")}`,
  );

/** Where a command runs and as whom: its writer, its store folder, and its relay. */
export interface Place extends Omit<Writer, "holds" | "kind"> {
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
export const withStore = async <T>(
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  body: (store: FactStore<DalboFacts>, writer: Writer) => Promise<CommandResult<T>>,
): Promise<CommandResult<T>> => {
  const place = await placeOf(ctx, from, args);
  if (!place.success) {
    return place;
  }
  const judging = await judgedFor(ctx, await whereOf(ctx, place.data));
  if (!judging.success) {
    return judging;
  }
  const { judged, kind, holds } = judging.data;
  const { folder: _folder, relay, ...rest } = place.data;
  const writer = { ...rest, kind, holds };
  ctx.recording?.placed({ repoId: writer.repoId, holds });
  try {
    return await using(
      await ctx.facts.open(judged, { kind, author: writer.me, relay, held: null }),
      (store) => body(store, writer),
    );
  } catch (error) {
    if (error instanceof StoreParityError) return parityRefusal(error, writer);
    if (error instanceof StoreUnreadable) return logUnreadable(error, writer.asMe);
    if (error instanceof StoreLocked) return lockedRefusal(judged.folder);
    throw error;
  }
};

/**
 * A write refused, said with what to do (slice-003a1, implementation, chosen 3): held by Evolu,
 * SQLite's COMMIT having failed after Evolu stored, copying them to SQLite completes the write, so
 * running it again would make another; anything else wasn't written, the pair's SQLite write undone
 * when Evolu refused, so it's run again (Design 5). For `writeTo`, and for a COMMIT failing at the
 * end of `exclusive`, after the body (`signAndWriteWith`).
 */
export const refusalOf = (error: unknown, asMe: ShownWords): CommandResult<never> =>
  error instanceof StoreWriteError && error.heldBy === "evolu"
    ? {
        success: false,
        error: {
          code: "STORE_WRITE_FAILED",
          message: message`${whyOf(error)}${lineBreak()}evolu took them, so copying them to sqlite completes the write: pnpm dalbo facts copy${asMe}`,
          // Evolu holds them: written in part, for a command that goes on after its facts to say so.
          partly: true,
        },
      }
    : failed(
        "STORE_WRITE_FAILED",
        message`${whyOf(error)}${lineBreak()}they weren't written: run it again`,
      );

/** Writes the facts to the store; a failure said as `refusalOf` says it. */
export const writeTo = async (
  store: FactStore<DalboFacts>,
  facts: readonly FactOf<DalboFacts>[],
  asMe: ShownWords,
): Promise<CommandResult<Written>> => {
  try {
    return succeeded(await store.write(facts));
  } catch (error) {
    return refusalOf(error, asMe);
  }
};

/**
 * `dalbo relay`: serves, from the repo's store folder, the relay the Evolu authors sync through,
 * until stopped; tells `started` where.
 */
export const serveRelay = async (
  ctx: Context,
  from: FilePath,
  port: number,
  started: (address: RelayAddress) => void,
): Promise<CommandResult<{ readonly port: number }>> => {
  const root = await rootOf(ctx, from);
  if (!root.success) {
    return root;
  }
  await ctx.facts.serveRelay(await storeFolderOf(ctx, root.data), port, started);
  return succeeded({ port });
};
