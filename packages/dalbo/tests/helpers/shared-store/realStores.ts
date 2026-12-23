import { HOLDS, type RealStore, type SharedStorage, wsAt } from "dalbo-facts/shared-test";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import type { Facts } from "../../../src/adapters/ports.ts";
import { factsOver } from "../../../src/adapters/facts.ts";
import { parityOver } from "../../../src/adapters/parity.ts";
import { type JsonRoot, jsonRootSchema } from "dalbo-store-json";
import { type StoreConfig, storeConfigSchema } from "../../../src/facts/layout/config.ts";
import { judge, type JudgedStore, judgedStoreOf } from "../../../src/facts/layout/version.ts";
import {
  type LockWait,
  TEN_SECONDS,
  relayAddressSchema,
  type Agent,
  type HeldStore,
  JSONL_FS,
  STORE_FILES,
  type StoreFolder,
  storeFolderSchema,
} from "dalbo-facts";
import { factsGiven, UNHELD } from "../../../shared-test/opening.ts";

/**
 * Real stores on disk, opened as a command opens them (slice-031a, Design 1): what the shared test
 * and the other dalbo beside it, a process of its own, both open.
 */

/** Nothing listens there: each Evolu store works alone, as with no relay running. */
const NO_RELAY = relayAddressSchema.parse(wsAt("localhost:9/"));

/** dalbo's own stores, waiting `lockWait` for a lock, and hardly at all for a relay that isn't there. */
const factsWaiting = (lockWait: LockWait): Facts =>
  parityOver(factsOver(factsGiven({ lockWait, syncWaitMs: 200 })));

/** The store folder inside a test's own, and the root its JSON store is at. */
export const storeFolderIn = (top: string): StoreFolder =>
  storeFolderSchema.parse(join(top, "store"));
export const jsonRootIn = (top: string): JsonRoot => jsonRootSchema.parse(join(top, "root"));

/** What `init` would write for these stores, at this dalbo's newest migration. */
const configFor = (top: string, holds: readonly HeldStore[], facts: Facts): StoreConfig => {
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
const judgedNow = async (top: string, store: RealStore, facts: Facts): Promise<JudgedStore> => {
  const folder = storeFolderIn(top);
  const seen = await facts.look(folder);
  const config = configFor(top, HOLDS[store], facts);
  const opens = config.stores.flatMap(({ id, type }) => (type === "parity" ? [] : [id]));
  const version = judge(seen, facts.known, null, opens);
  if (version.is !== "current") throw new Error(`the test's store is ${JSON.stringify(version)}`);
  return judgedStoreOf(folder, version, config);
};

/** The stores made in `top`, empty, with their config, as `init` makes them. */
export const madeIn = async (top: string, store: RealStore, author: Agent): Promise<void> => {
  const facts = factsWaiting(TEN_SECONDS);
  const folder = storeFolderIn(top);
  const config = configFor(top, HOLDS[store], facts);
  await mkdir(folder, { recursive: true });
  for (const each of HOLDS[store]) {
    await (each === JSONL_FS
      ? facts.makeJson(judgedStoreOf(folder, { is: "current" }, config))
      : facts.make(folder, each, author));
  }
  await facts.writeConfig(folder, config);
};

/** `store` in `top` opened as a command opens it: `Facts.look`, judged, then `Facts.open`. */
export const openIn =
  (top: string, store: RealStore): SharedStorage["open"] =>
  async (author, lockWait) => {
    const facts = factsWaiting(lockWait);
    const judged = await judgedNow(top, store, facts);
    const [first, second] = HOLDS[store];
    if (first === undefined) throw new Error("a store holds one at least");
    const kind = second === undefined ? first : "parity";
    return facts.open(judged, { kind, author, relay: NO_RELAY, ...UNHELD });
  };
