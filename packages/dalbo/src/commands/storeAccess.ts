import {
  commandLine,
  envVar,
  lineBreak,
  message,
  metavar,
  optionName,
  text,
  value,
} from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import { join } from "node:path";
import type { Context, FilePath, StoreChoice } from "../adapters/ports.ts";
import { DALBO_RELAY, type RelayAddress } from "../facts/relay.ts";
import type { DalboFacts, FactOf, FactType, StoredOf } from "../facts/schema.ts";
import { type Agent, agentSchema, type Repo } from "../facts/sliceSchema.ts";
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

/**
 * Which stores a command opens, and where they are (Design §3). Reads come from one store, picked
 * with `--store` (SQLite unless told otherwise). Writes go to both, SQLite and then Evolu, from the
 * start (devalbo, 2026-12-05: "start writing from outset to sqlite and evolu stores
 * simultaneously... figuring out which is a later decision").
 */

/** A read's options, parsed: `--store`, `--author`, `--relay`. */
export interface ReadArgs {
  readonly store: StoreKind | null;
  readonly author: Agent | null;
  readonly relay: RelayAddress | null;
}

/** A write's options, parsed: `--author`, which every write needs, and `--relay`. */
export interface WriteArgs {
  readonly author: Agent | null;
  readonly relay: RelayAddress | null;
}

/** The port `dalbo relay` serves on unless told otherwise: DALBO_RELAY's. */
export const RELAY_PORT = 4398;

/**
 * Who a command runs as: `--author`, or else `DALBO_AUTHOR`, set once per shell (slice-002a2,
 * Design 2; devalbo: "i don't want to always have to set --author flag"). With neither, every
 * command that touches the stores is refused (devalbo: "if no author is set, let's refuse for now
 * and see if there's friction").
 */
export const authorOf = (ctx: Context, given: Agent | null): CommandResult<Agent> => {
  if (given !== null) {
    return succeeded(given);
  }
  const set = ctx.env.author;
  if (set === null) {
    return failed(
      "AUTHOR_REQUIRED",
      message`no author: neither ${optionName("--author")} nor ${envVar("DALBO_AUTHOR")} names one${lineBreak()}set DALBO_AUTHOR for this shell: ${commandLine("export DALBO_AUTHOR=<you>")}`,
    );
  }
  const read = agentSchema.safeParse(set);
  return read.success
    ? succeeded(read.data)
    : failed(
        "VALUE_INVALID",
        message`${envVar("DALBO_AUTHOR")}: ${set} can't be read as ${metavar("AGENT")}${lineBreak()}${text(read.error.issues.map((issue) => issue.message).join("; "))}`,
      );
};

/**
 * What a command dalbo suggests takes to run as the same author: `--author` when it was given, and
 * nothing when `DALBO_AUTHOR` named it, as it will again (Design 2).
 */
export const asMeOf = (given: Agent | null): ShownWords =>
  shownWords(given === null ? "" : ` --author ${given}`);

/** Which store a read opens, as whom: every read has an author, as every write does (Design 2). */
export const readChoice = (args: ReadArgs, me: Agent): StoreChoice =>
  args.store === "evolu"
    ? { kind: "evolu", author: me, relay: args.relay ?? DALBO_RELAY }
    : { kind: "sqlite", author: me };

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
  const base = ctx.env.storeDir ?? join(ctx.env.home, ".local", "share", "dalbo");
  return storeFolderSchema.parse(join(base, await repoIdOf(ctx, root)));
};

/** Where a store of `kind` for the repo at `root` is: its folder, the repo id, its kind. */
export const storeWhereOf = async (
  ctx: Context,
  root: FilePath,
  kind: StoreKind,
): Promise<StoreWhere> =>
  storeWhereSchema.parse({
    folder: await storeFolderOf(ctx, root),
    repoId: ctx.env.testStoreDir === null ? await repoIdOf(ctx, root) : null,
    kind,
  });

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
const using = async <T>(
  store: FactStore<DalboFacts>,
  body: (store: FactStore<DalboFacts>) => Promise<T>,
): Promise<T> => {
  try {
    return await body(store);
  } finally {
    await store.close();
  }
};

/** What a read is about: the repo's moniker, its folder, and where its store is. */
export interface Reading {
  readonly repo: Repo;
  readonly root: FilePath;
  readonly where: StoreWhere;
}

/**
 * Opens the one store a read picked, for the repo at or above `from`, runs `body` on it with the
 * repo's moniker, its folder and where the store is, and closes it.
 */
export const withReadStore = async <T>(
  ctx: Context,
  from: FilePath,
  args: ReadArgs,
  body: (store: FactStore<DalboFacts>, reading: Reading) => Promise<T>,
): Promise<CommandResult<T>> => {
  const root = await rootOf(ctx, from);
  if (!root.success) {
    return root;
  }
  const me = authorOf(ctx, args.author);
  if (!me.success) {
    return me;
  }
  const choice = readChoice(args, me.data);
  const repo = await repoOf(ctx, root.data);
  const where = await storeWhereOf(ctx, root.data, choice.kind);
  return succeeded(
    await using(await ctx.facts.open(where.folder, choice), (store) =>
      body(store, { repo, root: root.data, where }),
    ),
  );
};

/** Both stores a write goes to, open, as its author. */
export interface WriteStores {
  readonly sqlite: FactStore<DalboFacts>;
  readonly evolu: FactStore<DalboFacts>;
}

/** What a write did in each store. */
export interface WrittenToBoth {
  readonly sqlite: Written;
  readonly evolu: Written;
}

/** Who's writing, and about which repo: its moniker, and its folder. */
export interface Writer {
  readonly me: Agent;
  /** What a suggested command takes to run as `me` (`asMeOf`). */
  readonly asMe: ShownWords;
  readonly repo: Repo;
  readonly root: FilePath;
}

/**
 * Opens both stores as `--author`, for the repo at or above `from`, runs `body` on them, and
 * closes them. Every write says who made it, so a write without `--author` is refused.
 */
export const withWriteStores = async <T>(
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  body: (stores: WriteStores, writer: Writer) => Promise<CommandResult<T>>,
): Promise<CommandResult<T>> => {
  const root = await rootOf(ctx, from);
  if (!root.success) {
    return root;
  }
  const author = authorOf(ctx, args.author);
  if (!author.success) {
    return author;
  }
  const me = author.data;
  const repo = await repoOf(ctx, root.data);
  const folder = await storeFolderOf(ctx, root.data);
  const relay = args.relay ?? DALBO_RELAY;
  return using(await ctx.facts.open(folder, { kind: "sqlite", author: me }), async (sqlite) =>
    using(await ctx.facts.open(folder, { kind: "evolu", author: me, relay }), (evolu) =>
      body({ sqlite, evolu }, { me, asMe: asMeOf(args.author), repo, root: root.data }),
    ),
  );
};

/** Every fact of a type in either store, each once: so the two can't hand out the same id. */
export const listEither = async <T extends FactType<DalboFacts>>(
  stores: WriteStores,
  type: T,
): Promise<readonly StoredOf<DalboFacts, T>[]> => {
  const [inSqlite, inEvolu] = await Promise.all([
    stores.sqlite.list(type),
    stores.evolu.list(type),
  ]);
  return [...new Map([...inSqlite, ...inEvolu].map((row) => [row.id, row])).values()];
};

type Settled<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly why: unknown };

const settle = <T>(promise: Promise<T>): Promise<Settled<T>> =>
  promise.then(
    (taken) => ({ ok: true, value: taken }),
    (why: unknown) => ({ ok: false, why }),
  );

/**
 * Writes the facts to SQLite, then to Evolu. Each store is tried, whatever the other did; a failure
 * names its store, and what the other store took stays. Facts are written once by content id, so
 * running the command again fills the gap and repeats nothing.
 */
export const writeBoth = async (
  stores: WriteStores,
  facts: readonly FactOf<DalboFacts>[],
): Promise<CommandResult<WrittenToBoth>> => {
  const sqlite = await settle(stores.sqlite.write(facts));
  const evolu = await settle(stores.evolu.write(facts));
  if (sqlite.ok && evolu.ok) {
    return succeeded({ sqlite: sqlite.value, evolu: evolu.value });
  }
  const failures = [
    ...(sqlite.ok ? [] : [`sqlite didn't take them (${String(sqlite.why)})`]),
    ...(evolu.ok ? [] : [`evolu didn't take them (${String(evolu.why)})`]),
  ];
  return failed("STORE_WRITE_FAILED", message`${failures.join("; ")}${lineBreak()}run it again`);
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
