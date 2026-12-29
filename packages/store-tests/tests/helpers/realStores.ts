import { HOLDS, type RealStore, wsAt } from "dalbo-facts/shared-test";
import type { EveryRow } from "dalbo-store-interface";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import {
  type Facts,
  factsOver,
  parityOver,
  type StoreConfig,
  storeConfigSchema,
  judge,
  type JudgedStore,
  judgedStoreOf,
  factsGiven,
  UNHELD,
} from "dalbo/shared-test";
import {
  type LockWait,
  TEN_SECONDS,
  relayAddressSchema,
  type DalboFacts,
  type Agent,
  type HeldStore,
  JSONL_FS,
  STORE_FILES,
  type StoreFolder,
  storeFolderSchema,
  type FilePath,
  durationMsSchema,
  type JsonRoot,
  jsonRootSchema,
} from "dalbo-facts";

/**
 * Real stores on disk, opened as a command opens them (slice-031a, Design 1): what the shared test
 * and the other dalbo beside it, a process of its own, both open.
 */

/** Nothing listens there: each Evolu store works alone, as with no relay running. */
const NO_RELAY = relayAddressSchema.parse(wsAt("localhost:9/"));

/** Hardly any wait for a relay that isn't there. */
const SYNC_WAIT = durationMsSchema.parse(200);

/** dalbo's own stores, waiting `lockWait` for a lock, and hardly at all for a relay that isn't there. */
const factsWith = (but: Parameters<typeof factsGiven>[0]): Facts =>
  parityOver(factsOver(factsGiven({ ...but, syncWaitMs: SYNC_WAIT })));
export const factsWaiting = (lockWait: LockWait): Facts => factsWith({ lockWait });

/** The store folder inside a test's own, and the root its JSON store is at. */
export const storeFolderIn = (top: FilePath): StoreFolder =>
  storeFolderSchema.parse(join(top, "store"));
export const jsonRootIn = (top: FilePath): JsonRoot => jsonRootSchema.parse(join(top, "root"));

/** What `init` would write for these stores, at this dalbo's newest migration. */
const configFor = (top: FilePath, holds: readonly HeldStore[], facts: Facts): StoreConfig => {
  const version = facts.known.at(-1);
  const configs = {
    sqlite: { file: STORE_FILES.sqlite },
    evolu: { folder: STORE_FILES.evolu },
    [JSONL_FS]: { root: jsonRootIn(top) },
  };
  const kept = holds.map((type) => ({ id: type, type, config: configs[type], version }));
  const parity = { id: "parity", type: "parity", config: { stores: holds } };
  return storeConfigSchema.parse({
    format: 1,
    repo: null,
    stores: holds.length === 1 ? kept : [...kept, parity],
    relay: { folder: STORE_FILES.relay },
  });
};

/** The folder looked at and judged, as before each command: refused here, the test's setup is wrong. */
const judgedNow = async (top: FilePath, store: RealStore, facts: Facts): Promise<JudgedStore> => {
  const folder = storeFolderIn(top);
  const seen = await facts.look(folder);
  const config = configFor(top, HOLDS[store], facts);
  const opens = config.stores.flatMap(({ id, type }) => (type === "parity" ? [] : [id]));
  const version = judge(seen, facts.known, null, opens);
  if (version.is !== "current") throw new Error(`the test's store is ${JSON.stringify(version)}`);
  return judgedStoreOf(folder, version, config);
};

/** The config of what's in `top`, whoever made it: one dalbo's to write at a time. */
export const configIn = async (top: FilePath, store: RealStore): Promise<void> => {
  const facts = factsWaiting(TEN_SECONDS);
  const folder = storeFolderIn(top);
  const config = configFor(top, HOLDS[store], facts);
  await facts.holdingLock(folder, () => facts.writeConfig(folder, config));
};

/** The stores made in `top`, empty, with their config, as `init` makes them. */
export const madeIn = async (top: FilePath, store: RealStore, author: Agent): Promise<void> => {
  const facts = factsWaiting(TEN_SECONDS);
  const folder = storeFolderIn(top);
  const config = configFor(top, HOLDS[store], facts);
  await mkdir(folder, { recursive: true });
  for (const each of HOLDS[store]) {
    const making =
      each === JSONL_FS
        ? facts.makeJson(judgedStoreOf(folder, { is: "current" }, config))
        : facts.make(folder, each, author);
    await making;
  }
  await configIn(top, store);
};

/** Where a store's words go: nowhere, but where a test looks at them. */
type Says = Parameters<typeof factsOver>[0]["said"];

/** Which store, where, and as whom. */
interface Opening {
  readonly top: FilePath;
  readonly store: RealStore;
  readonly author: Agent;
}
/** `store` in `top` opened by `facts` as a command opens it: `Facts.look`, judged, then `Facts.open`. */
const openedBy = async (
  facts: Facts,
  { top, store, author }: Opening,
): ReturnType<Facts["open"]> => {
  const judged = await judgedNow(top, store, facts);
  const [first, second] = HOLDS[store];
  if (first === undefined) throw new Error("a store holds one at least");
  const kind = second === undefined ? first : "parity";
  return facts.open(judged, { kind, author, relay: NO_RELAY, ...UNHELD });
};
export const openIn =
  (top: FilePath, store: RealStore) =>
  (author: Agent, lockWait: LockWait): ReturnType<Facts["open"]> =>
    openedBy(factsWaiting(lockWait), { top, store, author });
/** The same, what it says heard. */
export const openSaying =
  (top: FilePath, store: RealStore, said: Says) =>
  (author: Agent, lockWait: LockWait): ReturnType<Facts["open"]> =>
    openedBy(factsWith({ lockWait, said }), { top, store, author });

/** Every row of the one store in `top`, as an export reads it: opened as nobody's (slice-062d). */
export const everyRowIn = async (
  top: FilePath,
  store: HeldStore,
): Promise<EveryRow<DalboFacts>> => {
  const facts = factsWaiting(TEN_SECONDS);
  const folder = storeFolderIn(top);
  if (store === JSONL_FS)
    return facts.holdingLock(folder, (hold) =>
      facts.jsonIn(folder, jsonRootIn(top), hold).everyRow(),
    );
  const judged = await judgedNow(top, store, facts);
  return facts.everyRow(judged, store);
};
