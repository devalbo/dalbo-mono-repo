import type { ShownWords } from "dalbo-brands";
import type { FilePath, Context } from "../adapters/ports.ts";
import type { DalboFacts, FactId, FactOf } from "../facts/schema.ts";
import { type Agent, atSchema, type FactTime, type Repo } from "../facts/sliceSchema.ts";
import { factId } from "../facts/store.ts";
import { type CommandResult, succeeded } from "./result.ts";
import { type WriteArgs, type WriteStores, withWriteStores, writeBoth } from "./storeAccess.ts";

/** A fact as written: the fact, its id, and whether each store took it new (the same again isn't). */
export interface Signed {
  readonly fact: FactOf<DalboFacts>;
  readonly id: FactId;
  readonly written: { readonly sqlite: boolean; readonly evolu: boolean };
}

/** Who writes and when, in which repo (its moniker and its folder), and the stores, for a fact being made. */
export interface Signing {
  readonly me: Agent;
  /** What a command dalbo suggests takes to run as `me`: `--author`, or nothing (`asMeOf`). */
  readonly asMe: ShownWords;
  readonly at: FactTime;
  readonly repo: Repo;
  readonly root: FilePath;
  readonly stores: WriteStores;
}

/** Makes a fact (or says why it can't), from who writes it, when, and what the stores hold. */
export type Maker = (signing: Signing) => Promise<CommandResult<FactOf<DalboFacts>>>;

/** Facts written together: one at least. */
export type SomeFacts = readonly [FactOf<DalboFacts>, ...FactOf<DalboFacts>[]];

/** Each of them, as written. */
export type SomeSigned = readonly [Signed, ...Signed[]];

/** Facts to write together, and what else making them worked out, for after they're written. */
export interface Made<E> {
  readonly facts: SomeFacts;
  readonly extra: E;
}

/** What a write of several facts did: each as signed, and what making them worked out. */
export interface SignedWith<E> {
  readonly signed: SomeSigned;
  readonly extra: E;
}

/** One fact, written to both stores, as signed; or why a store refused it. */
const writeOne = async (
  stores: WriteStores,
  fact: FactOf<DalboFacts>,
): Promise<CommandResult<Signed>> => {
  const written = await writeBoth(stores, [fact]);
  return written.success
    ? succeeded({
        fact,
        id: factId(fact),
        written: {
          sqlite: written.data.sqlite.written > 0,
          evolu: written.data.evolu.written > 0,
        },
      })
    : written;
};

/** Facts written in order, each as signed; a store refusing one stops the rest. */
const writeAll = async (
  stores: WriteStores,
  [first, ...rest]: SomeFacts,
): Promise<CommandResult<SomeSigned>> => {
  const signed = await writeOne(stores, first);
  if (!signed.success) {
    return signed;
  }
  const others: Signed[] = [];
  for (const fact of rest) {
    const each = await writeOne(stores, fact);
    if (!each.success) {
      return each;
    }
    others.push(each.data);
  }
  return succeeded([signed.data, ...others] as const);
};

/**
 * Writes facts as `--author`, at the clock's time, to both stores, in order: the one way every
 * command writes, so each is signed and timed alike. They're made and written with every other
 * writer held off (SQLite's lock: Evolu can't lock across authors), so what `make` read, such as
 * the highest slice id, is still so when they're written. A store refusing one stops the rest.
 */
export const signAndWriteWith = <E>(
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  make: (signing: Signing) => Promise<CommandResult<Made<E>>>,
): Promise<CommandResult<SignedWith<E>>> =>
  withWriteStores(ctx, from, args, (stores, { me, asMe, repo, root }) =>
    stores.sqlite.exclusive(async () => {
      const at = atSchema.parse(new Date(ctx.now()).toISOString());
      const made = await make({ me, asMe, at, repo, root, stores });
      if (!made.success) {
        return made;
      }
      const signed = await writeAll(stores, made.data.facts);
      return signed.success ? succeeded({ signed: signed.data, extra: made.data.extra }) : signed;
    }),
  );

/** Nothing to write, found by making: what making worked out, with no facts. */
export interface Unmade<E> {
  readonly facts: null;
  readonly extra: E;
}

/** What a write that may have found nothing to write did: its facts as signed, or null. */
export interface MaybeSigned<E> {
  readonly signed: SomeSigned | null;
  readonly extra: E;
}

/**
 * As `signAndWriteWith`, but making may find there's nothing to write (a slice set to the state
 * it's in: slice-002a1's plan, Design 18): then nothing is, and that isn't a failure.
 */
export const signAndMaybeWrite = <E>(
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  make: (signing: Signing) => Promise<CommandResult<Made<E> | Unmade<E>>>,
): Promise<CommandResult<MaybeSigned<E>>> =>
  withWriteStores(ctx, from, args, (stores, { me, asMe, repo, root }) =>
    stores.sqlite.exclusive(async (): Promise<CommandResult<MaybeSigned<E>>> => {
      const at = atSchema.parse(new Date(ctx.now()).toISOString());
      const made = await make({ me, asMe, at, repo, root, stores });
      if (!made.success) {
        return made;
      }
      const { facts, extra } = made.data;
      if (facts === null) {
        return succeeded({ signed: null, extra });
      }
      const signed = await writeAll(stores, facts);
      return signed.success ? succeeded({ signed: signed.data, extra }) : signed;
    }),
  );

/** Writes one fact, as `signAndWriteWith` does. */
export const signAndWrite = async (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  make: Maker,
): Promise<CommandResult<Signed>> => {
  const signed = await signAndWriteWith(ctx, from, args, async (signing) => {
    const made = await make(signing);
    return made.success ? succeeded({ facts: [made.data] as const, extra: null }) : made;
  });
  return signed.success ? succeeded(signed.data.signed[0]) : signed;
};
