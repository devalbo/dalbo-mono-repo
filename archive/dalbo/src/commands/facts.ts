import { join } from "node:path";
import { z } from "zod";
import type { Context, StoreChoice } from "../adapters/ports.ts";
import {
  authorSchema,
  type Fact,
  type FactType,
  factSchema,
  factTypeSchema,
  type Stored,
} from "../facts/schema.ts";
import type { FactStore, Written } from "../facts/store.ts";
import {
  type RepoId,
  repoIdSchema,
  type StoreFolder,
  storeFolderSchema,
  type StoreWhere,
  storeWhereSchema,
} from "../facts/storeWhere.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { findRoot, repoOf } from "./workspace.ts";

/** The store options as typed: `--store`, `--author`, `--relay`. */
export interface StoreArgs {
  readonly store: string | undefined;
  readonly author: string | undefined;
  readonly relay: string | undefined;
}

/** The port `dalbo relay` serves on unless told otherwise; DALBO_RELAY's. */
export const RELAY_PORT = 4398;

/**
 * Which store, as whom. SQLite is the default and needs no author; Evolu writes as an author, so
 * it needs `--author`: each agent names itself.
 */
export const storeChoice = (args: StoreArgs): CommandResult<StoreChoice> => {
  const author = args.author === undefined ? undefined : authorSchema.safeParse(args.author);
  if (author !== undefined && !author.success) {
    return failed(
      "AUTHOR_INVALID",
      `--author ${String(args.author)}: ${z.prettifyError(author.error)}`,
    );
  }
  switch (args.store ?? "sqlite") {
    case "sqlite": {
      return succeeded({ kind: "sqlite", author: author?.data ?? null });
    }
    case "evolu": {
      return author === undefined
        ? failed(
            "AUTHOR_REQUIRED",
            "--store evolu writes as an author: name this agent with --author",
          )
        : succeeded({ kind: "evolu", author: author.data, relay: args.relay });
    }
    default: {
      return failed("STORE_UNKNOWN", `--store ${String(args.store)}: use sqlite or evolu`);
    }
  }
};

/**
 * Where this repo's stores live: per machine, outside the repo, shared by every worktree; or, for
 * tests of the real binary, exactly `TEST_DALBO_STORE_DIR`, with no git asked.
 */
export const storeDir = async (ctx: Context, root: string): Promise<StoreFolder> => {
  if (ctx.env.testStoreDir !== undefined) {
    return storeFolderSchema.parse(ctx.env.testStoreDir);
  }
  const base = ctx.env.storeDir ?? join(ctx.env.home, ".local", "share", "dalbo");
  return storeFolderSchema.parse(join(base, await repoIdOf(ctx, root)));
};

/** The repo's id: the start of its first commit, which names its store's folder. */
const repoIdOf = async (ctx: Context, root: string): Promise<RepoId> =>
  repoIdSchema.parse((await ctx.git.rootCommit(root)).slice(0, 12));

/** Where the chosen store for the repo at `root` is: its folder, the repo id, its kind. */
export const storeWhereOf = async (
  ctx: Context,
  root: string,
  choice: StoreChoice,
): Promise<StoreWhere> =>
  storeWhereSchema.parse({
    folder: await storeDir(ctx, root),
    repoId: ctx.env.testStoreDir === undefined ? await repoIdOf(ctx, root) : null,
    kind: choice.kind,
  });

/**
 * Opens the chosen store for the repo at `root`, runs `body` on it (with where it is), and closes
 * it.
 */
export const inStore = async <T>(
  ctx: Context,
  root: string,
  choice: StoreChoice,
  body: (store: FactStore, where: StoreWhere) => Promise<T>,
): Promise<T> => {
  const where = await storeWhereOf(ctx, root, choice);
  const store = await ctx.facts.open(where.folder, choice);
  try {
    return await body(store, where);
  } finally {
    await store.close();
  }
};

/**
 * Opens the chosen store for the repo at or above `from`, runs `body` on it with the repo's
 * moniker (`repoOf`), and closes it.
 */
export const withStore = async <T>(
  ctx: Context,
  from: string,
  args: StoreArgs,
  body: (store: FactStore, repo: string, where: StoreWhere) => Promise<T>,
): Promise<CommandResult<T>> => {
  const root = await findRoot(ctx, from);
  if (root === undefined) {
    return failed("ROOT_NOT_FOUND", `no pnpm-workspace.yaml at or above ${from}`);
  }
  const choice = storeChoice(args);
  if (!choice.success) {
    return choice;
  }
  const repo = await repoOf(ctx, root);
  return succeeded(
    await inStore(ctx, root, choice.data, (store, where) => body(store, repo, where)),
  );
};

/** JSON text as a value, or why it isn't JSON. */
const jsonOf = (text: string): { readonly value: unknown } | undefined => {
  try {
    const value: unknown = JSON.parse(text);
    return { value };
  } catch {
    return undefined;
  }
};

/** Facts as JSON: one fact or a list, each checked against its type's schema. */
export const parseFacts = (json: string): CommandResult<readonly Fact[]> => {
  const parsed = jsonOf(json);
  if (parsed === undefined) {
    return failed("FACT_INVALID", "--json: not JSON");
  }
  const facts = Array.isArray(parsed.value)
    ? z.array(factSchema).safeParse(parsed.value)
    : factSchema.transform((fact) => [fact]).safeParse(parsed.value);
  return facts.success
    ? succeeded(facts.data)
    : failed("FACT_INVALID", `--json: ${z.prettifyError(facts.error)}`);
};

/** `dalbo facts write`: writes each fact the store doesn't hold yet. */
export const writeFacts = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  json: string,
): Promise<CommandResult<Written>> => {
  const facts = parseFacts(json);
  return facts.success
    ? withStore(ctx, from, args, (store) => store.write(facts.data))
    : Promise.resolve(facts);
};

/** `dalbo facts list <type>`: every fact of the type. */
export const listFacts = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  type: string | undefined,
): Promise<CommandResult<readonly Stored<FactType>[]>> => {
  const known = factTypeSchema.safeParse(type);
  return known.success
    ? withStore(ctx, from, args, (store) => store.list(known.data))
    : Promise.resolve(
        failed(
          "FACT_TYPE_UNKNOWN",
          `facts list ${String(type)}: use one of ${factTypeSchema.options.join(", ")}`,
        ),
      );
};

/** `dalbo relay`: serves the relay the Evolu authors sync through, until stopped. */
export const serveRelay = async (
  ctx: Context,
  from: string,
  started: (url: string) => void,
  port?: string,
): Promise<CommandResult<{ readonly port: number }>> => {
  const root = await findRoot(ctx, from);
  if (root === undefined) {
    return failed("ROOT_NOT_FOUND", `no pnpm-workspace.yaml at or above ${from}`);
  }
  const number = z.coerce
    .number()
    .int()
    .min(1)
    .max(65_535)
    .safeParse(port ?? RELAY_PORT);
  if (!number.success) {
    return failed("PORT_INVALID", `--port ${String(port)}: a port is 1 to 65535`);
  }
  await ctx.facts.serveRelay(await storeDir(ctx, root), number.data, started);
  return succeeded({ port: number.data });
};
