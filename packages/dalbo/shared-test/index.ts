/**
 * What a test needs to open a store as a command does (slice-031b), for `dalbo-store-tests` alone: dalbo's own tests
 * take each thing by its path. dalbo has no other entry: nothing is built on it.
 */
export { factsOver } from "#src/adapters/facts.ts";
export { nodeProcesses } from "#src/adapters/node.ts";
export { parityOver } from "#src/adapters/parity.ts";
export type { Facts } from "#src/adapters/ports.ts";
export { devParityStore } from "#src/facts/devParityStore.ts";
export { StoreParityError } from "#src/facts/parity/gaps.ts";
export { type StoreConfig, storeConfigSchema } from "#src/facts/layout/config.ts";
export { judge, type JudgedStore, judgedStoreOf } from "#src/facts/layout/version.ts";
export { factsGiven, UNHELD } from "./opening.ts";
