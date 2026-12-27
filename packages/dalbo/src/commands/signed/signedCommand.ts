import type { Joined } from "#src/adapters/recordingPorts.ts";
import type { Context } from "#src/adapters/ports.ts";
import {
  type Before,
  type DalboFacts,
  factId,
  type FactType,
  type FilePath,
  type ReadingBegins,
  type RowsRead,
  type StoreLockedOf,
  type Timestamp,
  type Written,
} from "dalbo-facts";
import { type CommandError, type CommandResult, succeeded } from "#src/commands/result.ts";
import {
  intoOf,
  type Made,
  type MaybeSigned,
  type SignedWith,
  type Signing,
  type SomeFacts,
  type SomeSigned,
  type Unmade,
} from "#src/commands/signing.ts";
import { type WriteArgs, type Writer, withStore } from "#src/commands/storeAccess.ts";
import type { CommandStore } from "./commandStore.ts";
import { got, heldIn, joinedFor, type Reached, reachedFrom, refusalAfter } from "./reached.ts";

/**
 * A command that reads and then writes, signed (slice-033c, Designs 2 and 5): it reads and shows with no lock, and has the store's only to
 * decide again and write. Its facts go in one write with the run's own rows, all or none.
 */

type Kind = FactType<DalboFacts>;

/** Who runs it, and in which repo. */
export type Signer = Omit<Signing, "at">;

/** What was read, with no lock. */
export interface HasBefore<T extends Kind, F> {
  readonly who: Signer;
  readonly rows: RowsRead<DalboFacts, T>;
  readonly first: F;
}

/** What it decides by, under the lock: every row there is, and the time they're written with. */
export interface Deciding<T extends Kind, F, B> extends HasBefore<T, F> {
  readonly at: Timestamp;
  readonly found: B;
}

/** What a command makes: its facts, or none, and whatever else it has for after they're written. */
interface SomeMade {
  readonly facts: SomeFacts | null;
}

export interface SignedCommand<T extends Kind, F, B, M extends SomeMade> {
  readonly begins: ReadingBegins;
  readonly kinds: readonly T[];
  /** Before any row is read: a file is written after its row. */
  readonly first: (who: Signer) => Promise<F>;
  /** What it shows, or refuses; and whether there's something to write. */
  readonly before: (read: HasBefore<T, F>) => Promise<CommandResult<Before<B, M>>>;
  /** Decided again, by every row there is: it prints nothing, and asks no file and no git. */
  readonly decide: (read: Deciding<T, F, B>) => Promise<CommandResult<M>>;
  /** How it's said that the lock couldn't be had once `before` had shown something; as for any command, unless given. */
  readonly heldOff?: (locked: StoreLockedOf, found: B) => CommandError;
}

const signedBy = async (
  writer: Writer,
  [first, ...rest]: SomeFacts,
  ids: Written["ids"],
): Promise<SomeSigned> => {
  const into = intoOf(writer);
  const signed = async (fact: typeof first) => {
    const id = await factId(fact, writer.me);
    return { fact, id, into, written: ids.has(id) };
  };
  const head = await signed(first);
  const tail = await Promise.all(rest.map((fact) => signed(fact)));
  return [head, ...tail];
};

/** The command's store, and who writes to it. */
interface Opened {
  readonly store: CommandStore;
  readonly writer: Writer;
}

/** Where a command runs, and what it was given. */
export interface RunIn {
  readonly from: FilePath;
  readonly args: WriteArgs;
}

/** What a command made, and the ids of its rows the store hadn't. */
interface Ran<M> {
  readonly made: M;
  readonly ids: Written["ids"];
}

const NO_IDS: Written["ids"] = new Set();

/** What's worked out with no lock, and the run's rows it'll carry. */
interface Carrying<B> {
  readonly found: B;
  readonly carried: Joined["facts"];
}

/** A command as it runs. */
interface Running<T extends Kind, F, B, M extends SomeMade> {
  readonly command: SignedCommand<T, F, B, M>;
  readonly reached: Reached<B>;
}

/** Who writes, and as the command's told it. */
interface Whose {
  readonly writer: Writer;
  readonly who: Signer;
}

/** The command's own `before`; where there's something to write, the run's rows set aside to go with it. */
const beforeOf =
  <T extends Kind, F, B, M extends SomeMade>(
    ctx: Context,
    { writer, who }: Whose,
    { command, reached }: Running<T, F, B, M>,
  ) =>
  async (
    rows: RowsRead<DalboFacts, T>,
    first: F,
  ): Promise<Before<Carrying<B>, CommandResult<M>>> => {
    const next = await command.before({ who, rows, first });
    if (!next.success) return { next: "done", answer: next };
    if (next.data.next === "done") return { next: "done", answer: succeeded(next.data.answer) };
    const { found } = next.data;
    const joined = await joinedFor(ctx, writer);
    reached.add({ is: "held", joined, found });
    return { next: "hold", found: { found, carried: joined.facts } };
  };

const run = async <T extends Kind, F, B, M extends SomeMade>(
  ctx: Context,
  { store, writer }: Opened,
  { command, reached }: Running<T, F, B, M>,
): Promise<CommandResult<Ran<M>>> => {
  const { me, asMe, repo, repoId, root } = writer;
  const who: Signer = { me, asMe, repo, repoId, root };
  const { answer, written } = await store.readThenWrite<T, F, Carrying<B>, CommandResult<M>>({
    begins: command.begins,
    kinds: command.kinds,
    first: () => command.first(who),
    before: beforeOf(ctx, { writer, who }, { command, reached }),
    decide: async (rows, at, first, { found, carried }) => {
      const made = await command.decide({ who, rows, at, first, found });
      if (!made.success || made.data.facts === null) return { facts: null, answer: made };
      reached.add({ is: "given" });
      return { facts: [...made.data.facts, ...carried], answer: made };
    },
  });
  if (written !== null) reached.add({ is: "wrote" });
  return answer.success ? succeeded({ made: answer.data, ids: written?.ids ?? NO_IDS }) : answer;
};

/** A command, and what's made of what it made, once that's written. */
interface Runs<T extends Kind, F, B, M extends SomeMade, R> {
  readonly command: SignedCommand<T, F, B, M>;
  readonly after: (ran: Ran<M>, writer: Writer) => Promise<R>;
}

/** Runs it as `--author`, on the command's store; or its refusal, nothing written. */
const runAs = <T extends Kind, F, B, M extends SomeMade, R>(
  ctx: Context,
  { from, args }: RunIn,
  { command, after }: Runs<T, F, B, M, R>,
): Promise<CommandResult<R>> =>
  withStore(ctx, from, args, async (store, writer) => {
    const reached = reachedFrom<B>();
    try {
      const ran = await run(ctx, { store, writer }, { command, reached });
      if (!ran.success) return ran;
      const made = await after(ran.data, writer);
      return succeeded(made);
    } catch (error) {
      const refusal = refusalAfter(error, reached, { command, asMe: writer.asMe });
      if (refusal === null) throw error;
      return refusal;
    } finally {
      await heldIn(reached)?.joined.settle(got(reached, "wrote"));
    }
  });

/** A command that may find nothing to write: its facts as signed, or null where it found none. */
export const runSigned = <T extends Kind, F, B, E>(
  ctx: Context,
  runIn: RunIn,
  command: SignedCommand<T, F, B, Made<E> | Unmade<E>>,
): Promise<CommandResult<MaybeSigned<E>>> =>
  runAs(ctx, runIn, {
    command,
    after: async ({ made: { facts, extra }, ids }, writer) => {
      if (facts === null) return { signed: null, extra };
      const signed = await signedBy(writer, facts, ids);
      return { signed, extra };
    },
  });

/** One that always writes where it isn't refused. */
export const runWritten = <T extends Kind, F, B, E>(
  ctx: Context,
  runIn: RunIn,
  command: SignedCommand<T, F, B, Made<E>>,
): Promise<CommandResult<SignedWith<E>>> =>
  runAs(ctx, runIn, {
    command,
    after: async ({ made: { facts, extra }, ids }, writer) => {
      const signed = await signedBy(writer, facts, ids);
      return { signed, extra };
    },
  });

/** Facts that rest on no row, as a block's, whose run is over: written, and nothing read. */
export const writeSigned = (
  ctx: Context,
  runIn: RunIn,
  facts: SomeFacts,
): Promise<CommandResult<SignedWith<null>>> =>
  runWritten<never, null, null, null>(ctx, runIn, {
    begins: "now",
    kinds: [],
    first: () => Promise.resolve(null),
    before: () => Promise.resolve(succeeded({ next: "hold", found: null })),
    decide: () => Promise.resolve(succeeded({ facts, extra: null })),
  });

/** A command that refuses or writes: what it reads, what it checks, and the facts it makes of what it found. */
export interface CheckedWrite<T extends Kind, F, C, E> {
  readonly kinds: readonly T[];
  readonly first: (who: Signer) => Promise<F>;
  /** Every refusal: asked with no lock, and again under it by every row there is by then. */
  readonly check: (read: HasBefore<T, F>) => Promise<CommandResult<C>>;
  readonly make: (checked: C, signing: Signing) => Promise<Made<E>>;
}

/** Refused with no lock where it's refused, and written under it where it isn't. */
export const checkAndWrite = <T extends Kind, F, C, E>(
  ctx: Context,
  runIn: RunIn,
  { kinds, first, check, make }: CheckedWrite<T, F, C, E>,
): Promise<CommandResult<SignedWith<E>>> =>
  runWritten<T, F, null, E>(ctx, runIn, {
    begins: "now",
    kinds,
    first,
    before: async (read) => {
      const checked = await check(read);
      return checked.success ? succeeded({ next: "hold", found: null }) : checked;
    },
    decide: async ({ who, rows, first: had, at }) => {
      const checked = await check({ who, rows, first: had });
      if (!checked.success) return checked;
      const made = await make(checked.data, { ...who, at });
      return succeeded(made);
    },
  });

/** What a command that may have nothing to write came to: its rows, once there's a time for them. */
interface Settled<E> {
  readonly factsAt: ((at: Timestamp) => SomeFacts) | null;
  readonly extra: E;
}

/** One that may find there's nothing to write (a slice set to the state it's in: slice-002a1's plan, Design 18), and that's no failure. */
export const settleAndWrite = <T extends Kind, E>(
  ctx: Context,
  runIn: RunIn,
  {
    kinds,
    settle,
  }: {
    readonly kinds: readonly T[];
    readonly settle: (read: Pick<HasBefore<T, null>, "who" | "rows">) => CommandResult<Settled<E>>;
  },
): Promise<CommandResult<MaybeSigned<E>>> =>
  runSigned<T, null, null, E>(ctx, runIn, {
    begins: "now",
    kinds,
    first: () => Promise.resolve(null),
    before: (read) => {
      const settled = settle(read);
      if (!settled.success) return Promise.resolve(settled);
      const { factsAt, extra } = settled.data;
      return Promise.resolve(
        succeeded(
          factsAt === null
            ? { next: "done", answer: { facts: null, extra } }
            : { next: "hold", found: null },
        ),
      );
    },
    decide: (read) => {
      const settled = settle(read);
      if (!settled.success) return Promise.resolve(settled);
      const { factsAt, extra } = settled.data;
      return Promise.resolve(
        succeeded(factsAt === null ? { facts: null, extra } : { facts: factsAt(read.at), extra }),
      );
    },
  });
