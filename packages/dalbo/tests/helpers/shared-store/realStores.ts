import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import type { Facts } from "../../../src/adapters/ports.ts";
import { factsOver } from "../../../src/adapters/facts.ts";
import { parityOver } from "../../../src/adapters/parity.ts";
import { type JsonRoot, jsonRootSchema } from "../../../src/facts/json/jsonFiles.ts";
import { type StoreConfig, storeConfigSchema } from "../../../src/facts/layout/config.ts";
import { judge, type JudgedStore, judgedStoreOf } from "../../../src/facts/layout/version.ts";
import type { LockWait } from "../../../src/facts/lockWait.ts";
import { TEN_SECONDS } from "../../../src/facts/lockWait.ts";
import { relayAddressSchema } from "../../../src/facts/relayAddress.ts";
import type { Agent } from "../../../src/facts/sliceSchema.ts";
import {
  type HeldStore,
  JSONL_FS,
  type StoreFolder,
  storeFolderSchema,
} from "../../../src/facts/storeWhere.ts";
import { wsAt } from "../parts.ts";
import { configOf } from "../storeConfigs.ts";
import { factsGiven, UNHELD } from "../storeFiles.ts";
import type { SharedStorage, SharedStore } from "./sharedStore.contract.ts";

/**
 * Real stores on disk, opened as a command opens them (slice-031a, Design 1): what the shared test
 * and the other dalbo beside it, a process of its own, both open.
 */

/** A store the shared test opens for real: every one but the tests' own in memory. */
export type RealStore = Exclude<SharedStore, "memory">;

/** The stores each opens. */
export const HOLDS: Readonly<Record<RealStore, readonly HeldStore[]>> = {
  sqlite: ["sqlite"],
  evolu: ["evolu"],
  "jsonl-fs": [JSONL_FS],
  "sqlite and evolu": ["sqlite", "evolu"],
  "sqlite and jsonl-fs": ["sqlite", JSONL_FS],
  "evolu and jsonl-fs": ["evolu", JSONL_FS],
  "all three": ["sqlite", "evolu", JSONL_FS],
};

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
  const trio = configOf("trio", null, facts.known.at(-1));
  const kept = trio.stores.flatMap((entry) => {
    if (entry.type === "parity" || !holds.includes(entry.type)) return [];
    return [entry.type === JSONL_FS ? { ...entry, config: { root: jsonRootIn(top) } } : entry];
  });
  const parity = { id: "parity", type: "parity", config: { stores: holds } };
  return storeConfigSchema.parse({
    ...trio,
    stores: holds.length === 1 ? kept : [...kept, parity],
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
