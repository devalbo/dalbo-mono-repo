import { type LockWait, TEN_SECONDS } from "#src/stores/lockWait.ts";
import { type Agent, agentSchema } from "#src/sliceSchema.ts";
import { waitOf } from "#shared-test/locks/memoryLock.ts";
import { sliceAddedFact } from "#shared-test/rows/sliceFacts.ts";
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

/** Another dalbo by `maker`, B's, waiting as dalbo does unless `lockWait` says. */
const otherBy = (
  maker: SharedStorage["other"],
  lockWait: LockWait,
  author: Agent,
): Promise<OtherDalbo> => {
  if (maker === null) throw new Error("the memory store has no other dalbo");
  return maker(author, lockWait);
};

/** Another dalbo on `storage`. */
export const otherOn = (
  { other }: SharedStorage,
  lockWait: LockWait = TEN_SECONDS,
  author = AGENT_B,
): Promise<OtherDalbo> => otherBy(other, lockWait, author);

/** Another dalbo on `storage`, a process of its own where the store could otherwise be told of its writes. */
export const otherApartOn = (
  { otherApart }: SharedStorage,
  author = AGENT_B,
): Promise<OtherDalbo> => otherBy(otherApart, TEN_SECONDS, author);
