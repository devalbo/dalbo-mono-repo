import type {
  DalboFacts,
  FactType,
  HandedMade,
  HandedMaybe,
  HandedWrite,
  Handing,
} from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import type { CommandError, CommandResult } from "#src/commands/result.ts";
import type { RunIn, Signer } from "#src/commands/signed/signedCommand.ts";
import type { MaybeSigned, SignedWith } from "#src/commands/signing.ts";
import type { ForOne } from "#src/sliks/agentAsked.ts";
import type { MessagesRefusal } from "#src/sliks/messages/refusals.contract.ts";

/**
 * slice-049, messages' seam: the top's half, which stays in `dalbo`. By cl-albo1, 2026-12-29, the second version. In
 * `packages/dalbo/src/sliks/saying/`.
 */

/** What a sentence may name that isn't messages' to know. */
export interface SayingFor {
  /** The command that was run for one agent, for `not-who-runs-it` alone. */
  readonly command: ForOne;
}

type Case = MessagesRefusal["is"];

/** Every refusal's code and sentence. A case with none doesn't compile. */
export type SaysOf = {
  readonly [C in Case]: (
    refusal: Extract<MessagesRefusal, { readonly is: C }>,
    saying: SayingFor,
  ) => CommandError;
};

/** Any refusal of messages, said by that table. */
export type Said = (refusal: MessagesRefusal, saying: SayingFor) => CommandError;

/** How a refusal of the part's is said. */
type SaidOf<H extends Handing> = (refusal: H["refusal"]) => CommandError;

/** Who runs it, and what it makes. */
interface Run<M> extends Handing {
  readonly who: Signer;
  readonly made: M;
}

/**
 * Runs a write that was handed over and may find nothing to write, as `runSigned` runs one of `dalbo`'s own: the part's refusal by `said`, and the
 * store's as the store gave it, its fault, its row and its `partly` with it, which the part never has in its hand.
 */
export type RunHanded = <
  T extends FactType<DalboFacts>,
  E,
  H extends Run<HandedMaybe<DalboFacts, E>>,
>(
  ctx: Context,
  runIn: RunIn,
  handed: HandedWrite<DalboFacts, T, H>,
  said: SaidOf<H>,
) => Promise<CommandResult<MaybeSigned<H["made"]["extra"]>>>;

/** The same of one that always writes, as `runWritten` does: what's signed is never null. */
export type RunHandedWritten = <
  T extends FactType<DalboFacts>,
  E,
  H extends Run<HandedMade<DalboFacts, E>>,
>(
  ctx: Context,
  runIn: RunIn,
  handed: HandedWrite<DalboFacts, T, H>,
  said: SaidOf<H>,
) => Promise<CommandResult<SignedWith<H["made"]["extra"]>>>;
