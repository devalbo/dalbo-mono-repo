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
  StoreLocked,
  type StoreLockedOf,
  type Timestamp,
  type Written,
} from "dalbo-facts";
import { StoreUnreadable } from "dalbo-store-json";
import { isForEveryCommand } from "dalbo-store-sqlite";
import { type CommandError, type CommandResult, succeeded } from "#src/commands/result.ts";
import {
  intoOf,
  type Made,
  type MaybeSigned,
  NOTHING_JOINED,
  type SignedWith,
  type Signing,
  type SomeFacts,
  type SomeSigned,
  type Unmade,
} from "#src/commands/signing.ts";
import { type WriteArgs, type Writer, withStore } from "#src/commands/storeAccess.ts";
import type { CommandStore } from "./commandStore.ts";
import { refusalOf } from "./storeRefusals.ts";

/**
 * A command that reads and then writes, signed (slice-033c, Designs 2 and 5): it reads and shows with no lock, and has the store's only to
 * decide again and write. Its facts go in one write with the run's own rows, all or none.
 */

type Kind = FactType<DalboFacts>;

/** Who runs it, and in which repo. */
export type Signer = Omit<Signing, "at" | "store">;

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

/** How far a command has got: the run's rows it carries, and whether its facts were given to the store. */
interface Reached<B> {
  held: { readonly joined: Joined; readonly found: B } | null;
  given: boolean;
  wrote: boolean;
}

/** The run's own rows and its author's pending ones, set aside once there's something to write (slice-013a, Design 24). */
const joinedFor = async (ctx: Context, writer: Writer): Promise<Joined> => {
  const { me, repoId, holds } = writer;
  return (
    (await ctx.recording?.joining({ me, repoId, into: intoOf(writer), holds })) ?? NOTHING_JOINED
  );
};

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
  return [await signed(first), ...(await Promise.all(rest.map((fact) => signed(fact))))];
};

/** The command's store, and who writes to it. */
interface Opened {
  readonly store: CommandStore;
  readonly writer: Writer;
}

/** Where a command runs, and what it was given. */
interface Asked {
  readonly from: FilePath;
  readonly args: WriteArgs;
}

/** What was thrown once the command had shown something, said as its refusal; anything else thrown on. */
const refusalAfter = <T extends Kind, F, B, M extends SomeMade>(
  thrown: Parameters<typeof refusalOf>[0],
  { given, held }: Reached<B>,
  { heldOff }: SignedCommand<T, F, B, M>,
  writer: Writer,
): CommandResult<never> => {
  if (thrown instanceof StoreLocked && held !== null && heldOff !== undefined)
    return { success: false, error: heldOff(thrown, held.found) };
  // Said for every command as it is elsewhere: a log's line gone bad, a lock held, a file not writable.
  if (!given || thrown instanceof StoreUnreadable || isForEveryCommand(thrown)) throw thrown;
  return refusalOf(thrown, writer.asMe);
};

/** What a command made, and the ids of its rows the store hadn't. */
interface Ran<M> {
  readonly made: M;
  readonly ids: Written["ids"];
}

const NO_IDS: Written["ids"] = new Set();

const run = async <T extends Kind, F, B, M extends SomeMade>(
  ctx: Context,
  { store, writer }: Opened,
  command: SignedCommand<T, F, B, M>,
  reached: Reached<B>,
): Promise<CommandResult<Ran<M>>> => {
  const { me, asMe, repo, repoId, root } = writer;
  const who: Signer = { me, asMe, repo, repoId, root };
  const { answer, written } = await store.readThenWrite<
    T,
    F,
    { readonly found: B; readonly carried: Joined["facts"] },
    CommandResult<M>
  >({
    begins: command.begins,
    kinds: command.kinds,
    first: () => command.first(who),
    before: async (rows, first) => {
      const next = await command.before({ who, rows, first });
      if (!next.success) return { next: "done", answer: next };
      if (next.data.next === "done") return { next: "done", answer: succeeded(next.data.answer) };
      const { found } = next.data;
      const joined = await joinedFor(ctx, writer);
      reached.held = { joined, found };
      return { next: "hold", found: { found, carried: joined.facts } };
    },
    decide: async (rows, at, first, { found, carried }) => {
      const made = await command.decide({ who, rows, at, first, found });
      if (!made.success || made.data.facts === null) return { facts: null, answer: made };
      reached.given = true;
      return { facts: [...made.data.facts, ...carried], answer: made };
    },
  });
  reached.wrote = written !== null;
  return answer.success ? succeeded({ made: answer.data, ids: written?.ids ?? NO_IDS }) : answer;
};

/** Runs it as `--author`, on the command's store, `after` given what it made, once it's written; or its refusal, nothing written. */
const runAs = <T extends Kind, F, B, M extends SomeMade, R>(
  ctx: Context,
  { from, args }: Asked,
  command: SignedCommand<T, F, B, M>,
  after: (ran: Ran<M>, writer: Writer) => Promise<R>,
): Promise<CommandResult<R>> =>
  withStore(ctx, from, args, async (store, writer) => {
    const reached: Reached<B> = { held: null, given: false, wrote: false };
    try {
      const ran = await run(ctx, { store, writer }, command, reached);
      return ran.success ? succeeded(await after(ran.data, writer)) : ran;
    } catch (thrown) {
      return refusalAfter(thrown, reached, command, writer);
    } finally {
      await reached.held?.joined.settle(reached.wrote);
    }
  });

/** A command that may find nothing to write: its facts as signed, or null where it found none. */
export const runSigned = <T extends Kind, F, B, E>(
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  command: SignedCommand<T, F, B, Made<E> | Unmade<E>>,
): Promise<CommandResult<MaybeSigned<E>>> =>
  runAs(ctx, { from, args }, command, async ({ made: { facts, extra }, ids }, writer) => ({
    signed: facts === null ? null : await signedBy(writer, facts, ids),
    extra,
  }));

/** A command that refuses or writes: what it reads, what it checks, and the facts it makes of what it found. */
export interface CheckedWrite<T extends Kind, F, C, E> {
  readonly kinds: readonly T[];
  readonly first: (who: Signer) => Promise<F>;
  /** Every refusal: asked with no lock, and again under it by every row there is by then. */
  readonly check: (read: HasBefore<T, F>) => Promise<CommandResult<C>>;
  readonly make: (checked: C, signing: Signer & Pick<Signing, "at">) => Promise<Made<E>>;
}

/** Refused with no lock where it's refused, and written under it where it isn't. */
export const checkAndWrite = <T extends Kind, F, C, E>(
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  { kinds, first, check, make }: CheckedWrite<T, F, C, E>,
): Promise<CommandResult<SignedWith<E>>> => {
  const command: SignedCommand<T, F, null, Made<E>> = {
    begins: "now",
    kinds,
    first,
    before: async (read) => {
      const checked = await check(read);
      return checked.success ? succeeded({ next: "hold", found: null }) : checked;
    },
    decide: async ({ who, rows, first: had, at }) => {
      const checked = await check({ who, rows, first: had });
      return checked.success ? succeeded(await make(checked.data, { ...who, at })) : checked;
    },
  };
  return runAs(ctx, { from, args }, command, async ({ made: { facts, extra }, ids }, writer) => ({
    signed: await signedBy(writer, facts, ids),
    extra,
  }));
};
