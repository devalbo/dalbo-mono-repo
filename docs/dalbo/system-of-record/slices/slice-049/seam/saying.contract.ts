import type { DalboFacts, FactType, HandedWrite, Handing } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import type { CommandError, CommandResult } from "#src/commands/result.ts";
import type { RunIn, Signer } from "#src/commands/signed/signedCommand.ts";
import type { MaybeSigned } from "#src/commands/signing.ts";
import type { ForOne } from "#src/sliks/agentAsked.ts";
import type { MessagesRefusal } from "#src/messages/refusals.contract.ts";

/**
 * slice-049, messages' seam: the top's half, which stays in `dalbo`. By cl-albo1, 2026-12-29, the first version. In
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

/**
 * Runs a write that was handed over, as `runSigned` runs one of `dalbo`'s own: the part's refusal by `said`, and the store's as the store gave
 * it, its fault, its row and its `partly` with it, which the part never has in its hand.
 */
export type RunHanded = <T extends FactType<DalboFacts>, H extends Handing & { who: Signer }>(
  ctx: Context,
  runIn: RunIn,
  handed: HandedWrite<DalboFacts, T, H>,
  said: (refusal: H["refusal"]) => CommandError,
) => Promise<CommandResult<MaybeSigned<H["extra"]>>>;
