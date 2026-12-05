import { z } from "zod";
import type { Context } from "../adapters/ports.ts";
import { factSchema } from "../facts/schema.ts";
import { type FactStore, factId } from "../facts/store.ts";
import { type StoreArgs, storeChoice, withStore } from "./facts.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";

/** A coordination fact as written: its id, and whether it was new (the same fact again isn't). */
export interface Signed {
  readonly id: string;
  readonly written: boolean;
}

/** Who writes and when, in which repo, and the store, for a fact being made. */
export interface Signing {
  readonly me: string;
  readonly at: string;
  readonly repo: string;
  readonly store: FactStore;
}

/** Makes a fact's fields (or says why it can't), from who writes it, when, and the store. */
export type Maker = (signing: Signing) => Promise<CommandResult<unknown>>;

/** A maker that needs nothing from the store. */
export const plainly =
  (build: (signing: Omit<Signing, "store">) => unknown): Maker =>
  ({ store: _store, ...signing }) =>
    Promise.resolve(succeeded(build(signing)));

/** The writing agent: `--author`, which every coordination write needs, checked as a store's is. */
const signer = (args: StoreArgs): CommandResult<string> => {
  const choice = storeChoice(args);
  if (!choice.success) {
    return choice;
  }
  return choice.data.author === null
    ? failed("AUTHOR_REQUIRED", "name yourself with --author: every coordination fact says who")
    : succeeded(choice.data.author);
};

/** Checks the fields against their fact's schema and writes the fact. */
const writeChecked = async (store: FactStore, fields: unknown): Promise<CommandResult<Signed>> => {
  const fact = factSchema.safeParse(fields);
  if (!fact.success) {
    return failed("FACT_INVALID", z.prettifyError(fact.error));
  }
  const written = await store.write([fact.data]);
  return succeeded({ id: factId(fact.data), written: written.written > 0 });
};

/**
 * Writes one coordination fact as `--author`, at the clock's time: the one way every coordination
 * command writes, so each is signed, timed and checked against its schema alike.
 */
export const signAndWrite = async (
  ctx: Context,
  from: string,
  args: StoreArgs,
  make: Maker,
): Promise<CommandResult<Signed>> => {
  const me = signer(args);
  if (!me.success) {
    return me;
  }
  const at = new Date(ctx.now()).toISOString();
  const result = await withStore(ctx, from, args, async (store, repo) => {
    const fields = await make({ me: me.data, at, repo, store });
    return fields.success ? writeChecked(store, fields.data) : fields;
  });
  return result.success ? result.data : result;
};

/** The one fact among these whose id is or starts with `prefix` (ids are long: a few letters do). */
export const byId = <R extends { readonly id: string }>(
  rows: readonly R[],
  prefix: string,
  what: string,
): CommandResult<R> => {
  if (prefix === "") {
    return failed("ID_NOT_FOUND", `name a ${what} by its id, or the start of it`);
  }
  const exact = rows.find((row) => row.id === prefix);
  const matches = exact === undefined ? rows.filter((row) => row.id.startsWith(prefix)) : [exact];
  const [only, ...others] = matches;
  if (only === undefined) {
    return failed("ID_NOT_FOUND", `no ${what} with id ${prefix}`);
  }
  return others.length === 0
    ? succeeded(only)
    : failed("ID_AMBIGUOUS", `${String(matches.length)} ${what}s have ids starting ${prefix}`);
};

/** The facts about one repo; `null` (every repo) keeps them all. */
export const ofRepo = <R extends { readonly repo: string }>(
  rows: readonly R[],
  repo: string | null,
): R[] => rows.filter((row) => repo === null || row.repo === repo);

/** Latest first: by time, then by id, so facts written in the same millisecond still order. */
export const newestFirst = <R extends { readonly at: string; readonly id: string }>(
  a: R,
  b: R,
): number => b.at.localeCompare(a.at) || b.id.localeCompare(a.id);
