import {
  type AskedById,
  type DalboFacts,
  type FactStore,
  type HoldAndWrite,
  type ShortHolds,
  shortHoldsOver,
} from "dalbo-facts";
import type { OpenedStore } from "#src/adapters/folderPorts.ts";
import type { Context } from "#src/adapters/ports.ts";
import { timeOf } from "#src/recording/row.ts";

/**
 * The store as a command has it (slice-033c, Design 5): the two calls it reads and writes by, and the lists of those that only read. It
 * has no hold and no write of its own, so nothing slow comes back under the lock unseen.
 */
export type CommandStore = Omit<FactStore<DalboFacts>, keyof HoldAndWrite<DalboFacts>> &
  AskedById<DalboFacts> &
  ShortHolds<DalboFacts>;

/** An opened store, given its two calls; a row's time is the clock's, once the lock is had. */
export const commandStoreOf = (
  { now }: Pick<Context, "now">,
  store: OpenedStore,
): CommandStore => ({
  ...store,
  ...shortHoldsOver(store, () => timeOf(now())),
});
