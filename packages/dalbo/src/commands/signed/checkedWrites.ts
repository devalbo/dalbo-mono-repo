import type { Context } from "#src/adapters/ports.ts";
import type { DalboFacts, FactType, Timestamp } from "dalbo-facts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import type { Made, MaybeSigned, SignedWith, Signing, SomeFacts } from "#src/commands/signing.ts";
import {
  type HasBefore,
  type RunIn,
  runSigned,
  runWritten,
  type Signer,
} from "#src/commands/signed/signedCommand.ts";

/** The two shapes most signed commands have (slice-033c, Design 5): one refuses or writes, and one may find there's nothing to write. */

type Kind = FactType<DalboFacts>;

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
      return checked.success ? succeeded({ is: "hold", found: null }) : checked;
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
            ? { is: "done", answer: { facts: null, extra } }
            : { is: "hold", found: null },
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
