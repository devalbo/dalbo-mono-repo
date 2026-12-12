import type { ShownWords } from "dalbo-brands";
import type { FilePath, Context } from "../adapters/ports.ts";
import type { DalboFacts, FactId, FactOf } from "../facts/schema.ts";
import { type Agent, atSchema, type FactTime, type Repo } from "../facts/sliceSchema.ts";
import { factId } from "../facts/store.ts";
import { lineBreak, message } from "@optique/core/message";
import { StoreWriteError, whyOf } from "../facts/storeWriteError.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import type { FactStore } from "../facts/store.ts";
import type { StoreKind } from "../facts/storeWhere.ts";
import { type WriteArgs, withStore, writeTo } from "./storeAccess.ts";

/**
 * A fact as written: the fact, its id, the store it went to, and whether that store took it new
 * (the same again isn't).
 */
export interface Signed {
  readonly fact: FactOf<DalboFacts>;
  readonly id: FactId;
  readonly into: StoreKind;
  readonly written: boolean;
}

/** Who writes and when, in which repo (its moniker and its folder), and the stores, for a fact being made. */
export interface Signing {
  readonly me: Agent;
  /** What a command dalbo suggests takes to run as `me`: `--author`, or nothing (`asMeOf`). */
  readonly asMe: ShownWords;
  readonly at: FactTime;
  readonly repo: Repo;
  readonly root: FilePath;
  readonly store: FactStore<DalboFacts>;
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

/** Where facts are written: the store, which it is, and what a suggested command takes to run as its writer. */
interface Into {
  readonly store: FactStore<DalboFacts>;
  readonly kind: StoreKind;
  readonly asMe: ShownWords;
}

/** One fact, written to the store, as signed; or why the store refused it. */
const writeOne = async (
  { store, kind, asMe }: Into,
  fact: FactOf<DalboFacts>,
): Promise<CommandResult<Signed>> => {
  const written = await writeTo(store, [fact], asMe);
  return written.success
    ? succeeded({ fact, id: factId(fact), into: kind, written: written.data.written > 0 })
    : written;
};

/** A fact said by its type and its id's start, as a write's line says it. */
const named = (fact: FactOf<DalboFacts>): string => `${fact.type} ${factId(fact).slice(0, 8)}`;

/**
 * Several facts asked, and a store refused one: what was written and what wasn't, and no advice to
 * run it again or copy it over, since neither finishes it (cl-rp1's finding 3 on slice-002a;
 * backlog item 56 finishes it).
 */
const partRefusal = <T>(
  facts: SomeFacts,
  done: readonly Signed[],
  error: unknown,
): CommandResult<T> => {
  const refused = facts[done.length];
  const sqliteTook = error instanceof StoreWriteError && error.store === "evolu";
  const written = [
    ...done.map(
      (each) => `${named(each.fact)} to ${each.into === "parity" ? "sqlite and evolu" : each.into}`,
    ),
    ...(sqliteTook && refused !== undefined ? [`${named(refused)} to sqlite alone`] : []),
  ];
  const notWritten = facts.slice(done.length + (sqliteTook ? 1 : 0)).map((fact) => named(fact));
  if (written.length === 0) {
    // Nothing written, so running it again finishes it, as the one-fact refusal says (cl-rp1's A).
    return failed(
      "STORE_WRITE_FAILED",
      message`${whyOf(error)}${lineBreak()}they weren't written: run it again`,
    );
  }
  return {
    success: false,
    error: {
      code: "STORE_WRITE_FAILED",
      message: message`${whyOf(error)}${lineBreak()}written: ${written.join(", ")}; not written: ${notWritten.join(", ")}${lineBreak()}running it again won't finish it: a part-written write is backlog item 56`,
      partly: true,
    },
  };
};

/** One fact written, as signed; or what the store threw. */
const tried = async (
  { store, kind }: Into,
  fact: FactOf<DalboFacts>,
): Promise<{ readonly signed: Signed } | { readonly thrown: unknown }> => {
  try {
    const written = await store.write([fact]);
    return { signed: { fact, id: factId(fact), into: kind, written: written.written > 0 } };
  } catch (thrown) {
    return { thrown };
  }
};

/**
 * Facts written in order, each as signed; a store refusing one stops the rest. One fact refused
 * says what to do (`writeTo`); of several, what was written and what wasn't (`partRefusal`).
 */
const writeAll = async (into: Into, facts: SomeFacts): Promise<CommandResult<SomeSigned>> => {
  const [first, ...rest] = facts;
  if (rest.length === 0) {
    const one = await writeOne(into, first);
    return one.success ? succeeded([one.data] as const) : one;
  }
  const head = await tried(into, first);
  if ("thrown" in head) {
    return partRefusal(facts, [], head.thrown);
  }
  const done: Signed[] = [head.signed];
  for (const fact of rest) {
    const each = await tried(into, fact);
    if ("thrown" in each) {
      return partRefusal(facts, done, each.thrown);
    }
    done.push(each.signed);
  }
  return succeeded([head.signed, ...done.slice(1)] as const);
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
  withStore(ctx, from, args, (store, { me, asMe, kind, repo, root }) =>
    store.exclusive(async () => {
      const at = atSchema.parse(new Date(ctx.now()).toISOString());
      const made = await make({ me, asMe, at, repo, root, store });
      if (!made.success) {
        return made;
      }
      const signed = await writeAll({ store, kind, asMe }, made.data.facts);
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
  withStore(ctx, from, args, (store, { me, asMe, kind, repo, root }) =>
    store.exclusive(async (): Promise<CommandResult<MaybeSigned<E>>> => {
      const at = atSchema.parse(new Date(ctx.now()).toISOString());
      const made = await make({ me, asMe, at, repo, root, store });
      if (!made.success) {
        return made;
      }
      const { facts, extra } = made.data;
      if (facts === null) {
        return succeeded({ signed: null, extra });
      }
      const signed = await writeAll({ store, kind, asMe }, facts);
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
