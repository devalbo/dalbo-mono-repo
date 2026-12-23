import type { LockWait } from "../../../src/facts/lockWait.ts";
import { TEN_SECONDS } from "../../../src/facts/lockWait.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { waitOf } from "../locks/memoryLock.ts";
import { sliceAddedFact } from "../sliceFacts.ts";
import type { OtherDalbo, SharedStorage } from "./sharedStore.contract.ts";

/** What the shared test's cases with another dalbo are set up from (slice-031a). */

export const AGENT_A = agentSchema.parse("agent-a");
export const AGENT_B = agentSchema.parse("agent-b");

/** Where a refusal is wanted: the lock is held for as long as the test says, so it always outlasts this. */
export const SHORT = waitOf(60);

/** A slice of the test's own, told apart by its name. */
export const slice = (sliceName: string) => sliceAddedFact({ sliceName });

/** What a promise was refused with, or null. */
export const refusalOf = (doing: Promise<unknown>): Promise<unknown> =>
  doing.then(
    () => null,
    (error: unknown) => error,
  );

/** Another dalbo on `storage`, B's, waiting as dalbo does unless `lockWait` says. */
export const otherOn = (
  { other }: SharedStorage,
  lockWait: LockWait = TEN_SECONDS,
  author = AGENT_B,
): Promise<OtherDalbo> => {
  if (other === null) throw new Error("the memory store has no other dalbo");
  return other(author, lockWait);
};
