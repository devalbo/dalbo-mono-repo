import { z } from "zod";
import { type LockWait, TEN_SECONDS } from "#src/stores/lockWait.ts";
import { type Agent, agentSchema } from "#src/sliceSchema.ts";
import type { sliceNameSchema } from "#src/kinds/brands.ts";
import { waitOf } from "#shared-test/locks/memoryLock.ts";
import type { DalboFacts, FactOf, FactType, StoredOf } from "#src/schema.ts";
import type { Written } from "#src/stores/store.ts";
import { sliceAddedFact } from "#shared-test/rows/sliceFacts.ts";
import type { OtherDalbo, SharedStorage } from "./sharedStore.contract.ts";

/** What the shared test's cases with another dalbo are set up from (slice-031a). */

export const AGENT_A = agentSchema.parse("agent-a");
export const AGENT_B = agentSchema.parse("agent-b");

/** Where a refusal is wanted: the lock is held for as long as the test says, so it always outlasts this. */
export const SHORT = waitOf(60);

/** A slice of the test's own, told apart by its name. */
export const slice = (
  sliceName: z.input<typeof sliceNameSchema>,
): FactOf<DalboFacts, "sliceAdded"> => sliceAddedFact({ sliceName });

const thrownSchema = z.instanceof(Error);

/** What a write was refused with, or null. */
export const refusalOf = (doing: Promise<Written>): Promise<Error | null> =>
  doing.then(
    () => null,
    (error) => thrownSchema.parse(error),
  );

/** Fresh storage of one kind of store, for each test. */
export type Fresh = () => Promise<SharedStorage>;

type Open = SharedStorage["open"];

/** What `author` wrote, in a store closed again since. */
export const wroteBy = async (
  open: Open,
  author: Agent,
  facts: readonly FactOf<DalboFacts>[],
): Promise<Written> => {
  await using store = await open(author, TEN_SECONDS);
  const written = await store.write(facts);
  return written;
};

/** What a store `author` has opened since lists of a kind. */
export const listedBy = async <T extends FactType<DalboFacts>>(
  open: Open,
  author: Agent,
  kind: T,
): Promise<readonly StoredOf<DalboFacts, T>[]> => {
  await using store = await open(author, TEN_SECONDS);
  const listed = await store.list(kind);
  return listed;
};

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
