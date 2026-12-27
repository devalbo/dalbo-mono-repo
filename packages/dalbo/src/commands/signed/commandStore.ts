import { type DalboFacts, type FactStore, type ShortHolds, shortHoldsOver } from "dalbo-facts";
import type { OpenedStore } from "#src/adapters/folderPorts.ts";
import type { Context } from "#src/adapters/ports.ts";
import { timeOf } from "#src/recording/row.ts";

/** The store as a command has it: with the two calls it reads and writes by (slice-033c, Design 5). */
export type CommandStore = FactStore<DalboFacts> & ShortHolds<DalboFacts>;

/** An opened store, given its two calls; a row's time is the clock's, once the lock is had. */
export const commandStoreOf = (
  { now }: Pick<Context, "now">,
  store: OpenedStore,
): CommandStore => ({
  ...store,
  ...shortHoldsOver(store, () => timeOf(now())),
});
