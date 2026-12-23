import type { ShownWords } from "dalbo-brands";
import type { Context } from "../adapters/ports.ts";
import type { FilePath } from "../facts/basics/paths.ts";
import type { DalboFacts, FactId, FactOf } from "../facts/schema.ts";
import { type Timestamp, timestampSchema } from "../facts/kinds/brands.ts";
import type { Agent, Repo } from "../facts/sliceSchema.ts";
import { factId } from "../facts/factId.ts";
import { type CommandResult, succeeded } from "./result.ts";
import type { FactStore } from "../facts/store.ts";
import { StoreWriteError } from "../facts/storeWriteError.ts";
import { type WriteArgs, withStore, type Writer, writeTo } from "./storeAccess.ts";
import { refusalOf } from "./storeRefusals.ts";
import type { Joined } from "../adapters/recordingPorts.ts";
import type { HeldStore, RepoId } from "../facts/storeWhere.ts";

/**
 * A fact as written: the fact, its id, the stores it went to, and whether they took it new (the
 * same again isn't).
 */
export interface Signed {
  readonly fact: FactOf<DalboFacts>;
  readonly id: FactId;
  readonly into: readonly HeldStore[];
  readonly written: boolean;
}

/** Who writes and when, in which repo (its moniker and its folder), and the stores, for a fact being made. */
export interface Signing {
  readonly me: Agent;
  /** What a command dalbo suggests takes to run as `me`: `--author`, or nothing (`asMeOf`). */
  readonly asMe: ShownWords;
  readonly at: Timestamp;
  readonly repo: Repo;
  /** The repo's id, which every row it writes holds (slice-003a2a). */
  readonly repoId: RepoId;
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

/** Where facts are written: the store, the stores it writes into, and what a suggested command takes to run as its writer. */
interface Into {
  readonly store: FactStore<DalboFacts>;
  readonly into: readonly HeldStore[];
  readonly asMe: ShownWords;
  /** Who writes them, whose they are: in each one's id. */
  readonly me: Agent;
}

/** The stores a write goes into: every one the folder holds, through parity, or the one opened. */
const intoOf = ({ kind, holds }: Pick<Writer, "kind" | "holds">): readonly HeldStore[] =>
  kind === "parity" ? holds : [kind];

/** No rows to carry: a command not recorded. */
const NOTHING_JOINED: Joined = { facts: [], settle: () => Promise.resolve() };

/** The run's rows a write carries, and whether a write took them. */
interface Carried {
  readonly facts: Joined["facts"];
  wrote: boolean;
}

/**
 * Runs a write with the run's rows for it (slice-013a, Design 24, amended): its own `commandRan`
 * and its author's pending rows, taken before the store is held, and settled once it's committed,
 * as written only when it wrote something; whatever happens, a throw included.
 */
const joinedIn = async <T>(
  ctx: Context,
  writer: Writer,
  write: (carried: Carried) => Promise<CommandResult<T>>,
): Promise<CommandResult<T>> => {
  const { me, repoId, holds } = writer;
  const joined =
    (await ctx.recording?.joining({ me, repoId, into: intoOf(writer), holds })) ?? NOTHING_JOINED;
  const carried: Carried = { facts: joined.facts, wrote: false };
  let committedIt = false;
  try {
    const result = await write(carried);
    committedIt = result.success;
    return result;
  } finally {
    await joined.settle(committedIt && carried.wrote);
  }
};

/**
 * The facts written in one write, all or none (slice-003a1, Design 3), each as
 * signed, new or already there by the ids the store says it added; or the refusal `writeTo` gives,
 * none of them written to the store that refused.
 */
const writeAll = async (
  { store, into, asMe, me }: Into,
  facts: SomeFacts,
  carried: Carried,
): Promise<CommandResult<SomeSigned>> => {
  const written = await writeTo(store, [...facts, ...carried.facts], asMe);
  if (!written.success) {
    return written;
  }
  carried.wrote = true;
  const { ids } = written.data;
  const signed = async (fact: FactOf<DalboFacts>): Promise<Signed> => {
    const id = await factId(fact, me);
    return { fact, id, into, written: ids.has(id) };
  };
  const [first, ...rest] = facts;
  return succeeded([await signed(first), ...(await Promise.all(rest.map((fact) => signed(fact))))]);
};

/**
 * A command's `exclusive`, its COMMIT failing after the body said as a refusal, in words, never
 * Node's stack (slice-003a1, implementation, chosen 3): held by the others, copying completes it;
 * otherwise run it again.
 */
const committed = async <T>(
  asMe: ShownWords,
  run: () => Promise<CommandResult<T>>,
): Promise<CommandResult<T>> => {
  try {
    return await run();
  } catch (error) {
    if (error instanceof StoreWriteError) {
      return refusalOf(error, asMe);
    }
    throw error;
  }
};

/**
 * Writes facts as `--author`, at the clock's time, to every store, in one write: the one way every
 * command writes, so each is signed and timed alike. They're made and written with every other
 * writer held off (SQLite's lock: Evolu can't lock across authors), so what `make` read, such as
 * the highest slice id, is still so when they're written. A store refusing one keeps none of them
 * (slice-003a1, Design 3).
 */
export const signAndWriteWith = <E>(
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  make: (signing: Signing) => Promise<CommandResult<Made<E>>>,
): Promise<CommandResult<SignedWith<E>>> =>
  withStore(ctx, from, args, (store, writer) =>
    joinedIn(ctx, writer, (carried) => {
      const { me, asMe, repo, repoId, root } = writer;
      const into = intoOf(writer);
      return committed(asMe, () =>
        store.exclusive(async () => {
          const at = timestampSchema.parse(new Date(ctx.now()).toISOString());
          const made = await make({ me, asMe, at, repo, repoId, root, store });
          if (!made.success) {
            return made;
          }
          const signed = await writeAll({ store, into, asMe, me }, made.data.facts, carried);
          return signed.success
            ? succeeded({ signed: signed.data, extra: made.data.extra })
            : signed;
        }),
      );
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
  withStore(ctx, from, args, (store, writer) =>
    joinedIn(ctx, writer, (carried) => {
      const { me, asMe, repo, repoId, root } = writer;
      const into = intoOf(writer);
      return committed(asMe, () =>
        store.exclusive(async (): Promise<CommandResult<MaybeSigned<E>>> => {
          const at = timestampSchema.parse(new Date(ctx.now()).toISOString());
          const made = await make({ me, asMe, at, repo, repoId, root, store });
          if (!made.success) {
            return made;
          }
          const { facts, extra } = made.data;
          if (facts === null) {
            return succeeded({ signed: null, extra });
          }
          const signed = await writeAll({ store, into, asMe, me }, facts, carried);
          return signed.success ? succeeded({ signed: signed.data, extra }) : signed;
        }),
      );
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
